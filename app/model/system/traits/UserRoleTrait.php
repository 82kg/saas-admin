<?php

namespace app\model\system\traits;

use app\model\system\Role;

trait UserRoleTrait
{
    /**
     * 用户角色多对多关联
     * 
     * @return mixed
     */
    public function roles()
    {
        return $this->belongsToMany(Role::class, 'user_role', 'role_id', 'user_id');
    }

    /**
     * 关联查询角色数据
     * 
     * @return mixed
     */
    public function getRoles()
    {
        return $this->roles()->select();
    }



    /**
     * 关联查询角色id
     * 
     * @return mixed
     */
    public function getRolesId()
    {
        return $this->getRoles()->column('id');
    }


    /**
     * 关联新增角色数据
     * 
     * @param array $roles
     * @return mixed
     */
    public function saveRoles(array $roles)
    {
        if (empty($roles)) {
            return true;
        }

        $roles = array_values(array_unique(array_map('intval', $roles)));
        sort($roles);

        // 校验角色均属于当前租户，避免跨租户绑定
        if (\app\model\system\Role::whereIn('id', $roles)->count() !== count($roles)) {
            throw new \core\exception\FailedException('存在不属于当前租户的数据');
        }

        return $this->roles()->attach($roles, ['tenant_id' => \core\tenant\TenantContext::id()]);
    }


    /**
     * 关联更新角色数据
     * 
     * @param array $roles
     * @return boolean
     */
    public function updateRoles(array $roles)
    {

        $this->roles()->detach(); //删除关联数据
        $this->saveRoles($roles); //新增关联数据
        return true;
    }
}
