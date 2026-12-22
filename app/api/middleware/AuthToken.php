<?php
namespace app\api\middleware;
use core\service\jwt\Factory;
use core\exception\FailedException;
use core\tenant\TenantContext;
use Exception;

class AuthToken {

    /**
     * 校验前台令牌并建立租户上下文
     *
     * @param \app\Request $request 请求对象
     * @param \Closure $next 后续处理
     * @return mixed
     */
	public function handle($request, \Closure $next)
    {
        $jwt = Factory::getInstance('api');
        try {
            $userInfo = $jwt->verifyAccessToken();
        } catch (\Exception $e) {
            throw new FailedException($e->getMessage(), httpCode: 401);
        }

        // 缺少租户信息直接拒绝，不能缺省为 0
        if (!array_key_exists('tenant_id', $userInfo) || (int) $userInfo['tenant_id'] <= 0) {
            throw new FailedException('登录状态已失效，请重新登录', httpCode: 401);
        }

        $tenantId = (int) $userInfo['tenant_id'];
        TenantContext::set($tenantId);

        $request->macro('user_id', fn() => $userInfo['id']);
        $request->macro('tenantId', fn() => $tenantId);

        return $next($request);
    }

}
