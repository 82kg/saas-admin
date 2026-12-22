<?php

namespace app\adminapi\controller\platform;

use core\base\BaseController;
use app\model\system\Tenant as TenantModel;
use app\service\system\TenantProvisionService;
use core\exception\FailedException;

/**
 * 平台后台 - 租户管理
 */
class Tenant extends BaseController
{
    private $service;

    /**
     * 构造方法
     *
     * @param TenantProvisionService $service 租户开通服务
     */
    public function __construct(TenantProvisionService $service)
    {
        parent::__construct();
        $this->service = $service;
    }

    /**
     * 租户列表
     *
     * @return \think\Response
     */
    public function index()
    {
        $keyword = trim((string) $this->request->param('keyword', ''));
        $page = max(1, (int) $this->request->param('page', 1));
        $pageSize = min(100, max(1, (int) $this->request->param('pageSize', 15)));

        $query = TenantModel::order('id', 'asc');
        if ($keyword !== '') {
            $query->whereLike('name|code', $keyword);
        }
        $total = (clone $query)->count();
        $list = $query->page($page, $pageSize)->select()->toArray();

        $this->success([
            'total' => $total,
            'current_page' => $page,
            'per_page' => $pageSize,
            'data' => $list,
        ]);
    }

    /**
     * 租户详情
     *
     * @param int $id 租户 id
     * @return \think\Response
     */
    public function read($id)
    {
        $tenant = TenantModel::find($id);
        if (!$tenant) {
            throw new FailedException('租户不存在');
        }
        $this->success($tenant);
    }

    /**
     * 开通租户
     *
     * @return \think\Response
     */
    public function save()
    {
        $data = $this->request->post();
        $result = $this->service->create($data);
        $this->success($result, '开通成功');
    }

    /**
     * 更新租户信息 / 停用 / 续期
     *
     * @param int $id 租户 id
     * @return \think\Response
     */
    public function update($id)
    {
        $tenant = TenantModel::find($id);
        if (!$tenant) {
            throw new FailedException('租户不存在');
        }
        $allowed = ['name', 'logo', 'contact_name', 'contact_phone', 'status', 'expire_time', 'max_user', 'remark'];
        $data = [];
        foreach ($allowed as $field) {
            if ($this->request->has($field)) {
                $data[$field] = $this->request->param($field);
            }
        }
        if (isset($data['status']) && !in_array((int) $data['status'], [1, 2], true)) {
            throw new FailedException('状态值不正确');
        }
        $tenant->save($data);
        // 状态/到期时间变化后立即清理缓存，保证旧 token 及时失效
        TenantProvisionService::clearTenantCache((int) $id);
        $this->success('更新成功');
    }

    /**
     * 逻辑删除租户
     *
     * @param int $id 租户 id
     * @return \think\Response
     */
    public function delete($id)
    {
        if ((int) $id === TenantProvisionService::TEMPLATE_TENANT_ID) {
            throw new FailedException('模板租户不能删除');
        }
        $tenant = TenantModel::find($id);
        if (!$tenant) {
            throw new FailedException('租户不存在');
        }
        $tenant->delete();
        TenantProvisionService::clearTenantCache((int) $id);
        $this->success('删除成功');
    }

    /**
     * 重置租户管理员密码
     *
     * @param int $id 租户 id
     * @return \think\Response
     */
    public function resetPassword($id)
    {
        $password = (string) $this->request->post('password', '');
        if ($password === '') {
            $password = (string) config('system.def_password');
        }
        $this->service->resetAdminPassword((int) $id, $password);
        $this->success(['password' => $password], '重置成功');
    }
}
