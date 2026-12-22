<?php

namespace app;

use app\service\user\AuthService;
use Spatie\Macroable\Macroable;
use app\model\system\User;
use core\exception\FailedException;

// 应用请求对象类
class Request extends \think\Request
{
    use Macroable;

    protected $filter = ['htmlspecialchars', 'trim'];

    /**
     * 获取请求参数并剔除受保护字段
     *
     * 租户 id 只能来自签名后的 JWT claims，禁止由请求参数指定
     *
     * @param string|array $name 参数名
     * @param mixed $default 默认值
     * @param string|array|null $filter 过滤方法
     * @return mixed
     */
    public function param($name = '', $default = null, string | array | null $filter = '')
    {
        $params = parent::param($name, $default, $filter);
        if (is_array($params) && array_key_exists('tenant_id', $params)) {
            unset($params['tenant_id']);
        }
        return $params;
    }

    /**
     * 当前登录的后台用户
     *
     * @return user
     */
    public function user()
    {
        try {
            $user = app()->make(AuthService::class)->user();
        } catch (\Exception $e) {
              throw new FailedException($e->getMessage(), httpCode:401);
        }
        return $user;
    }
}
