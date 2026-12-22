<?php

namespace app;

use think\App;
use think\initializer\Error as BaseError;

/**
 * 错误和异常处理初始化器
 *
 * 在 ThinkPHP 默认实现基础上屏蔽 PHP 8.5 的 E_DEPRECATED 弃用警告，
 * 避免框架及第三方依赖中 ReflectionProperty::setAccessible() 等调用
 * 被 error_reporting(E_ALL) 转成 ErrorException 导致接口返回 500。
 */
class Error extends BaseError
{
    /**
     * 注册异常处理
     *
     * @param App $app 应用实例
     * @return void
     */
    public function init(App $app)
    {
        // 先执行父类初始化，保持错误处理与异常处理行为一致
        parent::init($app);

        // 父类设置为 E_ALL，这里排除 E_DEPRECATED，避免 PHP 8.5 弃用警告中断请求
        error_reporting(E_ALL & ~E_DEPRECATED);
    }
}
