<?php

namespace core\base;

use think\Model;
use core\traits\{BaseModelTrait, TransTrait};
use core\ModelCollection;
use think\model\Collection;
use core\tenant\TenantContext;
use core\exception\FailedException;
abstract class BaseModel extends Model {
    use BaseModelTrait;
    use TransTrait;

    // 开启
    public const ENABLE = 1;
    // 禁用
    public const DISABLE = 2;

    /**
     * 全局查询范围：所有继承本类的模型，SELECT 时自动附加租户条件
     * @var array
     */
    protected $globalScope = ['tenant'];

    /**
     * 租户全局作用域
     *
     * 由父模型声明 $globalScope 后，ThinkORM 在 db() 中自动应用
     *
     * @param \core\BasisQuery $query 查询对象
     * @return void
     */
    public function scopeTenant($query): void
    {
        // 平台后台 / 安装迁移等显式声明的场景不过滤
        if (TenantContext::isBypassed()) {
            return;
        }

        $tenantId = TenantContext::id();

        // 上下文未初始化说明中间件链路被绕过，直接拒绝，避免全量可见
        if ($tenantId === null) {
            // 注意：FailedException 第 2 个参数是业务错误码，HTTP 状态码要用命名参数 httpCode
            throw new FailedException('租户上下文缺失', httpCode: 500);
        }

        // 不再对 tenant_id = 0 静默放行：租户 id 必须 > 0，否则视为非法上下文
        if ($tenantId <= 0) {
            throw new FailedException('租户上下文非法', httpCode: 500);
        }

        // 优先使用表名限定字段，避免 alias / join 场景下字段歧义
        $query->where($query->getTable() . '.tenant_id', $tenantId);
    }

    /**
     * 新增前自动写入租户 id
     *
     * 覆盖 storeBy / createBy / create / saveAll 等所有经模型事件的写入路径
     *
     * @param BaseModel $model 当前模型实例
     * @return void
     */
    public static function onBeforeInsert($model): void
    {
        // 平台表（Tenant/GenerateTable/GenerateField）没有 tenant_id 字段，
        // 它们显式把 globalScope 置空，用这一点判断是否需要注入，避免写入不存在的字段
        if (!in_array('tenant', $model->globalScope, true)) {
            return;
        }

        // bypass 场景（迁移/克隆/安装）必须显式指定 tenant_id，不能沿用外层上下文或静默注入
        if (TenantContext::isBypassed()) {
            $explicit = $model->getAttr('tenant_id');
            if ($explicit === null || (int) $explicit <= 0) {
                throw new FailedException('跨租户写入必须显式指定 tenant_id', httpCode: 500);
            }
            return;
        }

        $tenantId = TenantContext::id();
        if ($tenantId === null || $tenantId <= 0) {
            throw new FailedException('租户上下文缺失', httpCode: 500);
        }

        // 正常请求下强制覆盖，绝不信任请求参数或调用方传入的 tenant_id，
        // 防止前端通过 POST tenant_id=其他租户 把数据写入他租户
        $model->set('tenant_id', $tenantId);
    }

    /**
     * 重写更新方法，为带 tenant_id 的业务表自动追加租户条件并剔除 tenant_id 字段
     *
     * 原因：ThinkORM 的 update 走 db(null)，不会应用全局作用域，
     * saveAll / Model::update 等旁路需要在此兜底。
     *
     * @param array|object $data 更新的数据
     * @param mixed $where 更新条件
     * @param array $allowField 允许更新的字段
     * @param string $suffix 数据表后缀
     * @return static
     */
    public static function update(array | object $data, $where = [], array $allowField = [], string $suffix = '')
    {
        $model = new static();
        if (!empty($allowField)) {
            $model->allowField($allowField);
        }
        if (!empty($suffix)) {
            $model->setSuffix($suffix);
        }

        // 将数据转成数组，剔除 tenant_id（非 bypass 场景不允许通过更新迁移租户）
        if ($data instanceof Model) {
            $dataArr = $data->getData();
        } elseif (is_object($data) && !($data instanceof \ArrayAccess)) {
            $dataArr = get_object_vars($data);
        } else {
            $dataArr = (array) $data;
        }
        if (!TenantContext::isBypassed()) {
            unset($dataArr['tenant_id']);
        }

        // 追加租户条件作为 SQL 层兜底
        $whereArr = $where;
        if (!TenantContext::isBypassed() && in_array('tenant', $model->globalScope, true)) {
            $tenantId = TenantContext::id();
            if ($tenantId === null || $tenantId <= 0) {
                throw new FailedException('租户上下文缺失', httpCode: 500);
            }
            // 统一转成条件列表格式，避免与关联数组混用
            if (empty($whereArr)) {
                $whereArr = [];
            } elseif (is_array($whereArr) && !array_is_list($whereArr)) {
                $list = [];
                foreach ($whereArr as $k => $v) {
                    $list[] = [$k, '=', $v];
                }
                $whereArr = $list;
            }
            if (is_array($whereArr)) {
                $whereArr[] = ['tenant_id', '=', $tenantId];
            }
        }

        if (!empty($whereArr)) {
            $model->setUpdateWhere($whereArr);
        }

        $model->exists(true)->save($dataArr);
        return $model;
    }

    /**
     * 重写 collection
     *
     * @param array|iterable $collection
     * @param string|null $resultSetType
     * @return CatchModelCollection|mixed
     */
    public function toCollection(iterable $collection = [],  $resultSetType = null):Collection
    {
        $resultSetType = $resultSetType ?: $this->resultSetType;

        if ($resultSetType && false !== strpos($resultSetType, '\\')) {
            $collection = new $resultSetType($collection);
        } else {
            $collection = new ModelCollection($collection);
        }

        return $collection;
    }



}
