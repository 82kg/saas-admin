<?php

namespace app\adminapi\middleware;

use core\service\jwt\Factory;
use core\exception\FailedException;
use core\tenant\TenantContext;
use Exception;
class JwtAuth
{
    /**
     * 校验访问令牌并建立租户上下文
     *
     * @param \app\Request $request 请求对象
     * @param \Closure $next 后续处理
     * @return mixed
     */
    public function handle($request, \Closure $next)
    {
        $jwt = Factory::getInstance();
        try {
            $userInfo = $jwt->verifyAccessToken();
        } catch (Exception $e) {
            // 认证失败必须使用 httpCode: 401
            throw new FailedException($e->getMessage(), httpCode: 401);
        }

        // 平台 token 不允许访问租户业务路由
        if (($userInfo['scope'] ?? '') === 'platform') {
            throw new FailedException('无权访问该接口', httpCode: 403);
        }

        // 旧 token（改造前签发）没有 tenant_id，禁止缺省当成 0 或平台模式，直接拒绝并强制重新登录
        if (!array_key_exists('tenant_id', $userInfo) || (int) $userInfo['tenant_id'] <= 0) {
            throw new FailedException('登录状态已失效，请重新登录', httpCode: 401);
        }

        // 租户 id 只信任签名后的 claims，绝不能从请求参数读取
        $tenantId = (int) $userInfo['tenant_id'];
        TenantContext::set($tenantId);

        $request->macro('uid', fn() => $userInfo['id']);
        $request->macro('tenantId', fn() => $tenantId);

        return $next($request);
    }
}
