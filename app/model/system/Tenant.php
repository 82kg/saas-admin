<?php

namespace app\model\system;

use core\base\BaseModel;
use think\model\concern\SoftDelete;

/**
 * 租户模型（平台级表，不参与租户隔离）
 */
class Tenant extends BaseModel
{
    // 逻辑删除字段使用 delete_time（int 时间戳），与框架 SoftDelete 软删除机制一致；0 表示未删除
    use SoftDelete;
    protected $deleteTime = 'delete_time';
    protected $defaultSoftDelete = 0;

    // 平台表本身没有 tenant_id，必须关闭全局作用域，否则会被注入不存在的字段条件
    protected $globalScope = [];

    // 开启自动写入时间戳，create_time / update_time 均为 int
    protected $autoWriteTimestamp = 'int';
    protected $createTime = 'create_time';
    protected $updateTime = 'update_time';

    // 追加到期时间文本，便于前端直接展示
    protected $append = ['expire_text'];

    /**
     * 到期时间格式化
     *
     * @param mixed $value 原始值
     * @param array $data 当前行数据
     * @return string
     */
    public function getExpireTextAttr($value, $data)
    {
        return empty($data['expire_time']) ? '永久' : date('Y-m-d', $data['expire_time']);
    }
}
