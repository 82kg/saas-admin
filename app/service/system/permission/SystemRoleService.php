<?php

namespace app\service\system\permission;

use app\model\system\Role;
use core\exception\FailedException;
use core\tenant\TenantContext;

/**
 * 系统内置角色服务
 */
class SystemRoleService
{
    /**
     * 获取当前租户的超管角色 id
     *
     * @return int
     */
    public static function superRoleId(): int
    {
        $tenantId = TenantContext::id();
        if ($tenantId === null || $tenantId <= 0) {
            throw new FailedException('当前上下文无租户', httpCode: 500);
        }

        $id = Role::where('role_key', 'super_admin')->value('id');
        if (!$id) {
            throw new FailedException('租户未配置超级管理员角色，请联系平台管理员');
        }
        return (int) $id;
    }
}
