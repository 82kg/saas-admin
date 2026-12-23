<?php

namespace app\adminapi\middleware;

use core\tenant\TenantContext;
use core\exception\FailedException;
use app\model\system\Tenant;
use think\facade\Cache;

/**
 * 租户状态校验
 */
class TenantCheck
{
    /**
     * 租户元信息缓存键
     *
     * @param int $tenantId 租户 id
     * @return string
     */
    public static function cacheKey(int $tenantId): string
    {
        return 'tenant_meta_' . $tenantId;
    }

    /**
     * 校验当前请求所属租户是否可用
     *
     * @param \app\Request $request 请求对象
     * @param \Closure $next 后续处理
     * @return mixed
     */
    public function handle($request, \Closure $next)
    {
        $tenantId = TenantContext::id();

        // 租户路由不接受平台 token；租户上下文必须存在且 > 0
        if ($tenantId === null || $tenantId <= 0) {
            throw new FailedException('无权访问该接口', httpCode: 403);
        }

        // 租户状态缓存 60 秒，避免每个请求都查库；平台修改租户状态/到期时间时必须主动删除该缓存
        $tenant = Cache::remember(self::cacheKey($tenantId), function () use ($tenantId) {
            // Tenant 模型已关闭全局作用域并开启 delete_time 软删除，直接 find 即可
            return Tenant::find($tenantId)?->toArray();
        }, 60);

        if (empty($tenant)) {
            throw new FailedException('租户不存在或已删除', httpCode: 401);
        }
        if ((int) $tenant['status'] !== 1) {
            throw new FailedException('租户已停用，请联系平台管理员', httpCode: 403);
        }
        if (!empty($tenant['expire_time']) && $tenant['expire_time'] < time()) {
            throw new FailedException('租户已到期，请联系平台管理员续期', httpCode: 403);
        }

        return $next($request);
    }
}
