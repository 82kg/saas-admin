<?php

namespace app\service\user;

use app\model\system\PlatformUser;
use app\model\system\Tenant;
use app\model\system\User;
use app\service\user\LoginLimitService;
use core\base\BaseService;
use core\service\jwt\Factory;
use core\exception\FailedException;
use core\tenant\TenantContext;

class AuthService extends BaseService
{
    // 保存用户信息
    protected $user = null;
    protected $jwtAuth;

    /**
     * 构造方法
     */
    public function __construct()
    {
        parent::__construct();
        $this->jwtAuth = Factory::getInstance();
    }

    /**
     * 后台登录
     *
     * @param string $tenantCode 租户编码
     * @param string $username 用户名
     * @param string $password 密码
     * @return array
     */
    public function login(string $tenantCode, string $username, string $password): array
    {
        $limiter = new LoginLimitService();

        // 先按租户编码 + IP 做限流，避免枚举租户编码和暴力尝试
        if ($limiter->checkLockout($tenantCode, $username)) {
            throw new FailedException('由于多次输入错误密码，请10分钟后重试');
        }

        // 1. 解析租户（Tenant 模型已关闭全局作用域并开启 delete_time 软删除）
        $tenant = Tenant::where('code', $tenantCode)->find();
        if (!$tenant) {
            // 不区分“企业编码不存在”和“用户名或密码错误”，避免租户编码被枚举
            $limiter->recordFailedAttempt($tenantCode, $username);
            throw new FailedException('企业编码或用户名密码不正确');
        }
        if ((int) $tenant->status !== 1) {
            throw new FailedException('该企业已停用，请联系平台管理员');
        }
        if (!empty($tenant->expire_time) && $tenant->expire_time < time()) {
            throw new FailedException('该企业已到期，请联系平台管理员续期');
        }

        // 2. 建立租户上下文，后续所有查询自动按租户隔离
        TenantContext::set((int) $tenant->id);

        // 3. 用户名在租户内唯一（speed_user 已改为联合唯一索引），一次查询取回全部需要字段
        $user = User::field('status,id,password')->getByUsername($username);
        if (!$user || !password_verify($password, $user->password)) {
            $limiter->recordFailedAttempt($tenantCode, $username);
            throw new FailedException('用户名或密码不正确');
        }

        $limiter->clearAttempts($tenantCode, $username);

        if ($user->status == User::DISABLE) {
            throw new FailedException('你的账号已禁用，请与管理员联系');
        }

        $roleId = $user->getRolesId();

        // getRolesId() 返回数组（无角色时为空数组），不能用 === null 判断
        if (empty($roleId)) {
            throw new FailedException('你的账号尚未设置角色，请与管理员联系');
        }

        // 走模型实例 save，带租户上下文 + 模型事件兜底
        $user->save([
            'last_login_time' => time(),
            'last_login_ip' => request()->ip()
        ]);

        event('LoginLog', [$username, $user->id]);

        // 4. 租户 id 写入签名 claims，是后续请求唯一的租户来源
        return $this->jwtAuth->generateToken([
            'id' => $user->id,
            'tenant_id' => (int) $tenant->id,
        ]);
    }

    /**
     * 平台账号登录
     *
     * @param string $username 用户名
     * @param string $password 密码
     * @return array
     */
    public function platformLogin(string $username, string $password): array
    {
        $user = PlatformUser::where('username', $username)->find();
        if (!$user || !password_verify($password, $user->password)) {
            throw new FailedException('用户名或密码不正确');
        }
        if ((int) $user->status !== 1) {
            throw new FailedException('账号已禁用，请联系管理员');
        }

        $jwt = Factory::getInstance('platform');
        return $jwt->generateToken([
            'id' => (int) $user->id,
            'scope' => 'platform',
        ]);
    }

    /**
     * 获取用户
     *
     * @return User|null
     */
    public function user(): ?User
    {
        if (is_null($this->user)) {
            $this->user = User::where('id', request()->uid())->field('id,dept_id')->find();
        }
        return $this->user;
    }



    /**
     * 退出登录
     * @param string $refreshToken 刷新令牌
     */
    public function logout(string $refreshToken): void
    {
        $refreshToken = str_replace('Bearer ', '', $refreshToken);
        $accessToken = $this->jwtAuth->getToken();
        try {
            $this->jwtAuth->verifyAccessToken();
            $this->jwtAuth->addBlacklist($accessToken);
        } catch (\Exception) {}
        
        try {
            $this->jwtAuth->verifyRefreshToken($refreshToken);
            $this->jwtAuth->addBlacklist($refreshToken);
        } catch (\Exception) {}
    }


    /**
     * 刷新令牌
     *
     * @return string
     */
    public function refreshToken(): array
    {
        $token = $this->jwtAuth->getToken();
        return $this->jwtAuth->refreshToken($token);
    }
}
