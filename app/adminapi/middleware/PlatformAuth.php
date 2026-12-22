<?php

namespace app\adminapi\middleware;

use core\service\jwt\Factory;
use core\exception\FailedException;
use core\tenant\TenantContext;
use Exception;

/**
 * 平台后台认证中间件
 *
 * 只接受平台场景的 token，并在跨租户上下文中执行后续请求
 */
class PlatformAuth
{
    /**
     * 校验平台令牌并进入平台模式
     *
     * @param \app\Request $request 请求对象
     * @param \Closure $next 后续处理
     * @return mixed
     */
    public function handle($request, \Closure $next)
    {
        $jwt = Factory::getInstance('platform');
        try {
            $userInfo = $jwt->verifyAccessToken();
        } catch (Exception $e) {
            throw new FailedException($e->getMessage(), httpCode: 401);
        }

        if (($userInfo['scope'] ?? '') !== 'platform') {
            throw new FailedException('无权访问该接口', httpCode: 403);
        }

        $request->macro('platformUid', fn() => $userInfo['id']);
        $request->macro('uid', fn() => $userInfo['id']);

        // 平台模式通过 bypass 表示，仅本中间件包裹的请求生效
        return TenantContext::withoutTenant(function () use ($request, $next) {
            return $next($request);
        });
    }
}
