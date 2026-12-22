<?php

namespace app\model\system;

use core\base\BaseModel;

/**
 * 平台运营账号模型（平台级表，不参与租户隔离）
 */
class PlatformUser extends BaseModel
{
    // 平台表没有 tenant_id，关闭全局作用域
    protected $globalScope = [];

    // 开启自动写入时间戳
    protected $autoWriteTimestamp = 'int';
    protected $createTime = 'create_time';
    protected $updateTime = 'update_time';

    /**
     * 密码修改器
     *
     * @param string $value 明文密码
     * @return string
     */
    public function setPasswordAttr($value)
    {
        return password_hash($value, PASSWORD_DEFAULT);
    }
}
