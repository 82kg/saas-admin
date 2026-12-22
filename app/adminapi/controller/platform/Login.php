<?php

namespace app\adminapi\controller\platform;

use core\base\BaseController;
use app\service\user\AuthService;
use core\exception\FailedException;

/**
 * 平台后台登录
 */
class Login extends BaseController
{
    /**
     * 平台账号登录
     *
     * @param AuthService $auth 认证服务
     * @return \think\Response
     */
    public function login(AuthService $auth)
    {
        $username = $this->request->post('username');
        $password = $this->request->post('password');
        if (!$username || !$password) {
            throw new FailedException('用户名或密码不能为空');
        }
        $token = $auth->platformLogin($username, $password);
        $this->success($token, '登录成功');
    }

    /**
     * 平台退出登录
     *
     * @return \think\Response
     */
    public function logout()
    {
        $jwt = \core\service\jwt\Factory::getInstance('platform');
        $refreshToken = str_replace('Bearer ', '', (string) $this->request->post('refreshToken', ''));
        $accessToken = $jwt->getToken();
        try {
            $jwt->verifyAccessToken();
            $jwt->addBlacklist($accessToken);
        } catch (\Exception) {}
        try {
            if ($refreshToken) {
                $jwt->verifyRefreshToken($refreshToken);
                $jwt->addBlacklist($refreshToken);
            }
        } catch (\Exception) {}
        $this->success('退出登录成功');
    }

    /**
     * 刷新平台令牌
     *
     * @return \think\Response
     */
    public function refreshToken()
    {
        try {
            $jwt = \core\service\jwt\Factory::getInstance('platform');
            $token = $jwt->refreshToken($jwt->getToken());
        } catch (\Exception $e) {
            throw new FailedException($e->getMessage(), httpCode: 401);
        }
        $this->success($token);
    }
}
