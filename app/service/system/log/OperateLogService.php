<?php

namespace app\service\system\log;

use core\base\BaseService;
use app\model\system\OperateLog;
use think\facade\Db;

class OperateLogService extends BaseService
{

    
    public function __construct(OperateLog $model)
    {
        $this->model = $model;
    }



    /**
     * 获取列表
     * @return array
     */
    public function getList()
    {
        return $this->model->search()->order('id', 'desc')->with(['user'])->paginate();
    }


    /**
     * 删除
     * @param  int  $id
     * @return bool
     */
    public function delete($id)
    {
        return $this->model->deleteBy($id);
    }


    /**
     * 清空登录日志
     *
     */
    public function clear()
    {
        // 按租户删除，禁止 TRUNCATE（会清空所有租户且隐式提交事务）
        return $this->model->where('tenant_id', \core\tenant\TenantContext::id())->delete();
    }
}
