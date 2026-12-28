<?php
// +----------------------------------------------------------------------
// | 平台后台路由（平台账号专用，使用 platform 中间件）
// +----------------------------------------------------------------------
use think\facade\Route;

// 平台登录（无需认证）
Route::group('platform', function () {
    Route::post('login', 'platform.Login/login');
    Route::post('logout', 'platform.Login/logout');
    Route::get('refreshToken', 'platform.Login/refreshToken');
});

// 平台管理接口（需平台认证）
Route::group('platform', function () {
    Route::resource('tenant', 'platform.Tenant')->except(['create', 'edit']);
    Route::post('tenant/resetPassword/:id', 'platform.Tenant/resetPassword');
})->middleware('platform');
