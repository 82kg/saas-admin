<?php

namespace app\service\system;

use app\model\system\Tenant;
use core\base\BaseService;
use core\exception\FailedException;
use core\tenant\TenantContext;
use think\facade\Db;

/**
 * 租户开通服务
 *
 * 从模板租户（默认租户 id=1）复制菜单、角色、权限关联、字典与部门，
 * 并创建租户管理员账号
 */
class TenantProvisionService extends BaseService
{
    /**
     * 模板租户 id
     */
    public const TEMPLATE_TENANT_ID = 1;

    /**
     * 开通新租户
     *
     * @param array $data 租户信息（code/name/logo/contact_name/contact_phone/expire_time/max_user/remark）
     * @return array 新租户信息
     */
    public function create(array $data): array
    {
        $code = trim((string) ($data['code'] ?? ''));
        if (!preg_match('/^[a-zA-Z0-9_]{2,50}$/', $code)) {
            throw new FailedException('租户编码只能由字母、数字、下划线组成，长度 2~50');
        }
        // 必须包含已逻辑删除的租户：uk_code 唯一索引不区分是否删除，
        // 只用普通查询会漏掉已删除租户，走到插入时触发数据库唯一键冲突返回 500
        if (Tenant::withTrashed()->where('code', $code)->find()) {
            throw new FailedException('租户编码已存在（含已删除租户，编码不可复用）');
        }

        return TenantContext::withoutTenant(function () use ($data, $code) {
            return Db::transaction(function () use ($data, $code) {
                $now = time();
                $tenantId = Db::name('tenant')->insertGetId([
                    'code' => $code,
                    'name' => trim((string) ($data['name'] ?? $code)),
                    'logo' => (string) ($data['logo'] ?? ''),
                    'contact_name' => (string) ($data['contact_name'] ?? ''),
                    'contact_phone' => (string) ($data['contact_phone'] ?? ''),
                    'status' => (int) ($data['status'] ?? 1),
                    'expire_time' => (int) ($data['expire_time'] ?? 0),
                    'max_user' => (int) ($data['max_user'] ?? 0),
                    'remark' => (string) ($data['remark'] ?? ''),
                    'create_time' => $now,
                    'update_time' => $now,
                    'delete_time' => 0,
                ]);

                $this->cloneFromTemplate($tenantId);

                return [
                    'id' => $tenantId,
                    'code' => $code,
                    'admin_username' => 'admin',
                    'admin_password' => config('system.def_password'),
                ];
            });
        });
    }

    /**
     * 从模板租户复制基础数据
     *
     * @param int $tenantId 新租户 id
     * @return void
     */
    protected function cloneFromTemplate(int $tenantId): void
    {
        $templateId = self::TEMPLATE_TENANT_ID;

        // 1. 复制部门（按 parent_id 映射）
        $deptMap = [];
        $departments = Db::name('department')->where('tenant_id', $templateId)->order('id', 'asc')->select()->toArray();
        foreach ($departments as $dept) {
            $oldId = $dept['id'];
            unset($dept['id']);
            $dept['tenant_id'] = $tenantId;
            $dept['parent_id'] = $deptMap[$dept['parent_id']] ?? 0;
            $deptMap[$oldId] = Db::name('department')->insertGetId($dept);
        }

        // 2. 复制菜单（按 pid 递归建立 old_id -> new_id 映射）
        $menuMap = [];
        $menus = Db::name('menu')->where('tenant_id', $templateId)->order('id', 'asc')->select()->toArray();
        // 多轮遍历，确保父菜单先复制
        $pending = $menus;
        $guard = 0;
        while (!empty($pending) && $guard < 50) {
            $guard++;
            $next = [];
            foreach ($pending as $menu) {
                $oldPid = (int) $menu['pid'];
                if ($oldPid !== 0 && !isset($menuMap[$oldPid])) {
                    $next[] = $menu;
                    continue;
                }
                $oldId = $menu['id'];
                unset($menu['id']);
                $menu['tenant_id'] = $tenantId;
                $menu['pid'] = $oldPid === 0 ? 0 : $menuMap[$oldPid];
                $menuMap[$oldId] = Db::name('menu')->insertGetId($menu);
            }
            if (count($next) === count($pending)) {
                // 剩余菜单的父级在模板中不存在（历史孤儿数据），作为根菜单复制，避免丢失
                foreach ($pending as $menu) {
                    $oldId = $menu['id'];
                    unset($menu['id']);
                    $menu['tenant_id'] = $tenantId;
                    $menu['pid'] = 0;
                    $menuMap[$oldId] = Db::name('menu')->insertGetId($menu);
                }
                break;
            }
            $pending = $next;
        }

        // 3. 复制角色（role_key 保留，data_range 重置为全部数据）
        $roleMap = [];
        $roles = Db::name('role')->where('tenant_id', $templateId)->order('id', 'asc')->select()->toArray();
        foreach ($roles as $role) {
            $oldId = $role['id'];
            unset($role['id']);
            $role['tenant_id'] = $tenantId;
            $role['data_range'] = 1;
            $roleMap[$oldId] = Db::name('role')->insertGetId($role);
        }

        // 4. 复制权限关联（role_id / menu_id 按映射替换）
        $authRows = Db::name('auth_access')->where('tenant_id', $templateId)->select()->toArray();
        $insertAuth = [];
        foreach ($authRows as $row) {
            if (!isset($roleMap[$row['role_id']]) || !isset($menuMap[$row['menu_id']])) {
                continue;
            }
            $insertAuth[] = [
                'tenant_id' => $tenantId,
                'role_id' => $roleMap[$row['role_id']],
                'menu_id' => $menuMap[$row['menu_id']],
            ];
        }
        foreach (array_chunk($insertAuth, 500) as $chunk) {
            Db::name('auth_access')->insertAll($chunk);
        }

        // 5. 复制字典（直接走 Db，不触发 Dict 模型事件，避免跨租户查重与缓存污染）
        $dicts = Db::name('dict')->where('tenant_id', $templateId)->select()->toArray();
        $insertDict = [];
        foreach ($dicts as $dict) {
            unset($dict['id']);
            $dict['tenant_id'] = $tenantId;
            $insertDict[] = $dict;
        }
        foreach (array_chunk($insertDict, 500) as $chunk) {
            Db::name('dict')->insertAll($chunk);
        }

        // 6. 创建管理员账号
        $templateSuperRoleId = null;
        foreach ($roles as $role) {
            if ($role['role_key'] === 'super_admin') {
                $templateSuperRoleId = $role['id'];
                break;
            }
        }
        $superRoleId = $templateSuperRoleId !== null ? ($roleMap[$templateSuperRoleId] ?? null) : null;
        if (!$superRoleId) {
            throw new FailedException('模板租户缺少超级管理员角色');
        }
        $adminId = Db::name('user')->insertGetId([
            'tenant_id' => $tenantId,
            'username' => 'admin',
            'password' => password_hash((string) config('system.def_password'), PASSWORD_DEFAULT),
            'realname' => '管理员',
            'pinyin' => '',
            'phone' => '',
            'email' => '',
            'dept_id' => 0,
            'status' => 1,
            'create_time' => time(),
            'avatar' => '',
            'last_login_time' => 0,
            'last_login_ip' => '',
            'is_admin' => 1,
        ]);
        Db::name('user_role')->insert([
            'tenant_id' => $tenantId,
            'user_id' => $adminId,
            'role_id' => $superRoleId,
        ]);
    }

    /**
     * 修改租户信息后清理状态缓存
     *
     * @param int $tenantId 租户 id
     * @return void
     */
    public static function clearTenantCache(int $tenantId): void
    {
        \think\facade\Cache::delete(\app\adminapi\middleware\TenantCheck::cacheKey($tenantId));
    }

    /**
     * 重置租户管理员密码
     *
     * @param int $tenantId 租户 id
     * @param string $password 新密码
     * @return void
     */
    public function resetAdminPassword(int $tenantId, string $password): void
    {
        TenantContext::withoutTenant(function () use ($tenantId, $password) {
            $admin = Db::name('user')->where('tenant_id', $tenantId)->where('username', 'admin')->find();
            if (!$admin) {
                throw new FailedException('租户管理员不存在');
            }
            Db::name('user')->where('id', $admin['id'])->update([
                'password' => password_hash($password, PASSWORD_DEFAULT),
            ]);
        });
    }
}
