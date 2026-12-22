<?php

namespace core\traits;

use core\facade\Util;
use core\base\BaseModel;
use core\tenant\TenantContext;
use core\exception\FailedException;

/**
 * 模型操作
 * trait baseModelTrait
 * @package core\traits
 */
trait BaseModelTrait {


    use DataRangScopeTrait;


    /**
     * 查询单个数据
     * @param  string $id      id主键
     * @param  array  $field   查询的字段
     * @param  bool   $trash   是否查询软删除的数据
     * @return mixed
     */
    public function findBy($id, $field = ['*'], $trash = false) {
        if ($trash) {
            return static::onlyTrashed()->find($id);
        }

        return static::where($this->getPk(), $id)->field($field)->find();
    }




    /**
     * 删除数据
     * @param string|array  $id  id主键
     * @param  bool $force    软删除/真删除
     * @return mixed
     */
    public function deleteBy($id, $force = false) {
        return static::destroy(is_array($id) ? $id : Util::strToArr($id), $force);
    }




    /**
     * 添加一条数据
     * @param  array  $data       添加的数据
     * @param  bool   $isValidate 是否需要验证数据
     * @return bool | int
     */
    public function storeBy(array $data) {
        if ($this->allowField($this->field)->save($this->filterSaveData($data))) {
            return $this->{$this->getPk()};
        }

        return false;
    }



    /**
     * 用于循环插入
     *
     * @param  array  $data
     * @return mixed
     */
    public function createBy(array $data) {

        $model = parent::create($this->filterSaveData($data), $this->field, true);

        return $model->{$this->getPk()};
    }



    /**
     * 批量插入
     *
     * @param array $data
     * @return mixed
     */
    public function insertAllBy(array $data) {
        $bypassed = TenantContext::isBypassed();
        $tenantId = TenantContext::id();

        // 非 bypass 场景必须有合法租户上下文
        if (!$bypassed && ($tenantId === null || $tenantId <= 0)) {
            throw new FailedException('租户上下文缺失', httpCode: 500);
        }

        $tableFields = $this->db()->getTableFields();
        $hasTenantField = in_array('tenant_id', $tableFields, true);
        $newData = [];
        foreach ($data as $item) {
            foreach ($item as $field => $value) {
                if (!in_array($field, $tableFields)) {
                    unset($item[$field]);
                }
            }
            if (in_array('create_time', $tableFields)) {
                $item['create_time'] = time();
            }
            if (in_array('update_time', $tableFields)) {
                $item['update_time'] = time();
            }
            // 批量插入不触发模型事件，必须在此显式写入租户 id
            if ($hasTenantField) {
                if ($bypassed) {
                    // bypass 下必须显式提供合法 tenant_id，避免写入 0 或旧租户
                    if (empty($item['tenant_id']) || (int) $item['tenant_id'] <= 0) {
                        throw new FailedException('跨租户批量写入必须显式指定 tenant_id', httpCode: 500);
                    }
                } else {
                    // 正常请求强制覆盖，忽略调用方传入值
                    $item['tenant_id'] = $tenantId;
                }
            }
            $newData[] = $item;
        }
        return $this->insertAll($newData);
    }



    /**
     * 更新一条数据
     * @param  string $id           id主键
     * @param  array  $data         更新的数据
     * @return bool
     */
    public function updateBy($id, $data, $field = ''): bool {
        $pk = $field ?: $this->getPk();

        // 先用带全局作用域的查询确认数据属于当前租户，防止跨租户越权更新
        // 原因：ThinkORM 的 update 走 db(null)，不会自动附加租户条件
        if (!static::where($pk, $id)->field($pk)->find()) {
            throw new FailedException('数据不存在');
        }

        // 不允许通过更新把数据“搬”到其他租户；bypass 场景（迁移）才允许显式修改
        if (!TenantContext::isBypassed()) {
            unset($data['tenant_id']);
        }

        // 追加租户条件作为 SQL 层兜底，缩小并发窗口下的越权风险
        $where = [[$pk, '=', $id]];
        if (!TenantContext::isBypassed() && in_array('tenant_id', $this->db()->getTableFields(), true)) {
            $where[] = ['tenant_id', '=', TenantContext::id()];
        }

        if (static::update($data, $where, $this->field)) {
            return true;
        }
        return false;
    }


    /**
     * 禁用/启用 如果表里面有 status 字段默认使用，当然也可以自定义字段
     *
     * @param $id
     * @param string $field
     * @return mixed
     */
    public function disOrEnable($id, $field = 'status') {
        $model = $this->findBy($id);
        if (!$model) {
            throw new FailedException('数据不存在');
        }

        $status = $model->{$field} == BaseModel::DISABLE ? BaseModel::ENABLE : BaseModel::DISABLE;

        $model->{$field} = $status;

        return $model->save();
    }



    /**
     * 恢复软删除的数据
     * @param  string $id 
     * @return mixed
     */
    public function recover($id) {
        $model = static::onlyTrashed()->find($id);
        if (!$model) {
            throw new FailedException('数据不存在');
        }
        return $model->restore();
    }





    /**
     * 过滤添加数据
     *
     * @param array $data
     * @return mixed
     */
    public function filterSaveData(array $data) {
        foreach ($data as $field => $value) {
            if (is_null($value)) {
                unset($data[$field]);
            }

            if ($field == $this->getPk()) {
                unset($data[$field]);
            }
        }

        // 正常请求下剔除请求传入的 tenant_id，由模型事件强制写入当前租户
        if (!TenantContext::isBypassed() && in_array('tenant', $this->globalScope ?? [], true)) {
            unset($data['tenant_id']);
        }

        return $data;
    }



    /**
     * 获取错误描述
     *
     * @return mixed
     */
    public function getError() {
        return $this->error;
    }







}
