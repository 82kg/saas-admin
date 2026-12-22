<?php

namespace app\adminapi\controller\tenant;

use core\base\BaseController;
use app\model\system\Tenant;
use core\exception\FailedException;

/**
 * 公开的租户信息接口（登录页使用，无需登录）
 */
class Info extends BaseController
{
    /**
     * 根据租户编码获取名称与 Logo
     *
     * @return \think\Response
     */
    public function info()
    {
        $code = trim((string) $this->request->param('code', ''));
        if ($code === '') {
            throw new FailedException('企业编码不能为空');
        }
        $tenant = Tenant::where('code', $code)->field('name,logo')->find();
        if (!$tenant) {
            // 不区分编码是否存在，降低枚举风险
            $this->error('企业编码不存在');
        }
        // 只返回名称与 Logo，不返回状态、到期时间等敏感信息
        $this->success([
            'name' => $tenant->name,
            'logo' => $tenant->logo,
        ]);
    }
}
