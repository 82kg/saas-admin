<?php

namespace core\tenant;

use core\exception\FailedException;

/**
 * 租户上下文（单请求单例）
 *
 * 三种状态：
 *  - 未初始化（null）：说明中间件链路缺失，任何模型查询都应直接报错，避免退化成全量查询
 *  - 租户模式（> 0）：正常租户请求
 *  - 平台模式：通过 withoutTenant() 的 bypass 嵌套表示，不再使用 tenant_id = 0 静默放行
 */
class TenantContext
{
    /** @var int|null 当前租户 id，null 表示尚未初始化 */
    private static ?int $tenantId = null;

    /** @var int 跨租户执行嵌套层数，> 0 时跳过租户过滤 */
    private static int $bypassDepth = 0;

    /**
     * 设置当前租户
     *
     * @param int $tenantId 租户 id，必须大于 0
     * @return void
     */
    public static function set(int $tenantId): void
    {
        self::$tenantId = $tenantId;
    }

    /**
     * 获取当前租户 id
     *
     * @return int|null null 表示上下文未初始化
     */
    public static function id(): ?int
    {
        return self::$tenantId;
    }

    /**
     * 是否处于跨租户模式（跳过租户过滤）
     *
     * @return bool
     */
    public static function isBypassed(): bool
    {
        return self::$bypassDepth > 0;
    }

    /**
     * 在「跳过租户过滤」的上下文中执行回调，用于安装、平台后台、数据迁移、租户克隆
     *
     * @param \Closure $callback 业务回调
     * @return mixed 回调返回值
     */
    public static function withoutTenant(\Closure $callback): mixed
    {
        self::$bypassDepth++;
        try {
            return $callback();
        } finally {
            // 无论成功失败都必须恢复，避免绕过状态泄漏到后续请求
            self::$bypassDepth--;
        }
    }

    /**
     * 在指定租户上下文中执行回调，结束后恢复原租户
     *
     * 用于租户克隆、批量迁移等需要临时切换租户的场景，避免直接 set() 污染外层状态
     *
     * @param int $tenantId 目标租户 id
     * @param \Closure $callback 业务回调
     * @return mixed 回调返回值
     */
    public static function runAs(int $tenantId, \Closure $callback): mixed
    {
        $previous = self::$tenantId;
        $previousBypass = self::$bypassDepth;
        self::$tenantId = $tenantId;
        // 显式切入目标租户时临时撤销 bypass，否则平台上下文里调用 runAs 仍会被 scopeTenant 忽略
        self::$bypassDepth = 0;
        try {
            return $callback();
        } finally {
            self::$tenantId = $previous;
            self::$bypassDepth = $previousBypass;
        }
    }

    /**
     * 是否已初始化（非 null）
     *
     * @return bool
     */
    public static function isInitialized(): bool
    {
        return self::$tenantId !== null;
    }

    /**
     * 清理上下文，CLI 多任务场景必须调用
     *
     * @return void
     */
    public static function clear(): void
    {
        self::$tenantId = null;
        self::$bypassDepth = 0;
    }
}
