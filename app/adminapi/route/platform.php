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

// 代码生成器（平台工具，租户不可用）
Route::group('generator', function () {
    //获取所有的数据表
    Route::get('getAllTable', 'system.generator/getAllTable');
    //生成代码
    Route::post('makeCode/:id', 'system.generator/makeCode');
    //预览生成目录
    Route::get('previewPath', 'system.generator/previewPath');
    //预览代码
    Route::get('preview/:id', 'system.generator/preview');
    //目标租户菜单树
    Route::get('menus', 'system.generator/menus');
    //目标租户字典类型
    Route::get('dictTypes', 'system.generator/dictTypes');
    //删除字段
    Route::delete('deleteFiled/:id', 'system.generator/deleteFiled');
    //下载（需平台认证）
    Route::get('download', 'system.generator/download');
    //列表
    Route::get('', 'system.generator/index');
    //新增（导入数据表）
    Route::post('', 'system.generator/save');
    //编辑数据
    Route::get(':id/edit', 'system.generator/edit');
    //更新
    Route::put(':id', 'system.generator/update');
    //删除
    Route::delete(':id', 'system.generator/delete');
})->middleware('platform');
