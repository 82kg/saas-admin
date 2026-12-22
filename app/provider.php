<?php
use app\ExceptionHandle;
use app\Request;

// 容器Provider定义文件
return [
    'think\Request'          => Request::class,
    'think\exception\Handle' => ExceptionHandle::class,
    // 使用自定义错误初始化器，屏蔽 PHP 8.5 的 E_DEPRECATED 弃用警告
    'think\initializer\Error' => \app\Error::class,
];
