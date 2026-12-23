<?php

namespace app\service\system\permission;

use core\base\BaseService;
use app\model\system\Role;
use core\exception\FailedException;

class RoleService extends BaseService
{


    public function __construct(Role $model)
    {
        $this->model = $model;
    }


    /**
     * 获取列表
     * @return array
     */
    public function getList()
    {
        return $this->model->search()->paginate();
    }


    /**
     * 获取所有列表
     * @return array
     */
    public function getAll()
    {
        return $this->model->field('id,name')->select();
    }

    /**
     * 保存
     * @param array $data
     * @return int
     */
    public function save(array $data)
    {
        $id = $this->model->storeBy($data);
        // 自定义数据范围时才需要保存部门关联，参数缺失时用空数组兜底并提供数组校验
        if ((int) ($data['data_range'] ?? 0) === 2) {
            $departments = $data['departments'] ?? [];
            if (!is_array($departments)) {
                throw new FailedException('部门参数格式错误');
            }
            $this->model->saveDepartments($departments);
        }
        return $id;
    }


    /**
     * 更新
     * @param int $id
     * @param array $data
     * @return bool
     */
    public function update($id, array $data)
    {
        $departments = $data['departments'] ?? [];
        if (!is_array($departments)) {
            throw new FailedException('部门参数格式错误');
        }
        $result = $this->model->updateBy($id, $data);
        $this->model->find($id)->updateDepartments($departments);
        return $result;
    }



    /**
     * 获取编辑的数据
     *
     * @param  int  $id
     * @return array
     */
    public function edit($id)
    {
        $role = $this->model->findOrFail($id);
        $role->departments = $role->getDepartmentId();
        return $role;
    }


    /**
     * 删除
     * @param  $id  id主键
     * @return bool
     */
    public function delete($id)
    {
        $role = $this->model->find($id);
        if (!$role) {
            throw new FailedException('数据不存在');
        }
        // 超级管理员不能删除（以 role_key 判断，兼容多租户自增 id）
        if ($role->role_key === 'super_admin') {
            throw new FailedException('超级管理员不能删除');
        }
        // 判断角色是否已分配用户
        $isEmpty = $role->getUsers()->isEmpty();
        if (!$isEmpty) {
            throw new FailedException('删除失败,该角色已分配用户');
        }      
        try {
            $this->transaction(function () use ($id, $role) {
                // 删除角色
                $this->model->deleteBy($id);
                // 删除部门关联
                $role->departments()->detach();
                // 删除菜单关联
                $role->menus()->detach();
            });
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }
}
