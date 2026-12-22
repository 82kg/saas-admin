<?php

namespace app\model\system;

use core\base\BaseModel;
use app\service\system\DictService;
use core\exception\FailedException;

class Dict extends BaseModel
{

    const CATEGORYNAME = 'dict_type';

    //类型
    public function searchTypeAttr($query, $value)
    {
        $query->where('type', $value);
    }

    //名称
    public function searchKeyAttr($query, $value)
    {
        $query->whereLike('name', $value);
    }


    //模型事件更新前
    public static function onBeforeUpdate($model): void
    {
        // 仅排序等局部更新时没有 type/value，跳过唯一性校验，避免拼出 value IS NULL 的条件
        $type = $model->getAttr('type');
        $value = $model->getAttr('value');
        if ($type === null || $value === null) {
            return;
        }
        $map[] = ['id', "<>", $model->getAttr('id')];
        $map[] = ['value', "=", $value];
        $map[] = ['type', "=", $type];
        $validate = $model->where($map)->count('id');
        if ($validate > 0) {
            throw new FailedException('属性值已存在');
        }
    }


    //模型事件新增前
    public static function onBeforeInsert($model): void
    {
        // 先注入租户 id，再在当前租户范围内做唯一性校验
        parent::onBeforeInsert($model);
        $map['type'] = $model->getAttr('type');
        $map['value'] = $model->getAttr('value');
        $validate = $model->where($map)->count('id');
        if ($validate > 0) {
            throw new FailedException('属性值已存在');
        }
    }

    //模型事件写入后
    public static function onAfterWrite($model)
    {   
        $server = new DictService($model);
        $server->updateCache();
    }
}
