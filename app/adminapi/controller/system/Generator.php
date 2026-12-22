<?php

namespace app\adminapi\controller\system;

use core\base\BaseController;
use app\service\system\GeneratorService;
use app\adminapi\validate\system\GeneratorValidate;
use think\facade\Env;

class Generator extends BaseController
{

    private $service;

    function __construct(GeneratorService $service)
    {
        parent::__construct();
        $this->service = $service;
        $this->checkAccess();
    }


    /**
     * 代码生成器访问校验
     * 
     * @return void
     */
    protected function checkAccess(): void
    {
        if (Env::get('app_debug') == false) {
            $this->error('代码生成仅开发模式下可用');
        }
        if (!Env::get('ENABLE_CODE_GENERATOR', false)) {
            $this->error('代码生成器未开启，如需使用请在 .env 中设置 ENABLE_CODE_GENERATOR = true');
        }
        // 代码生成器属于平台工具：只允许平台账号在平台模式下使用（含 download 下载）
        if (!\core\tenant\TenantContext::isBypassed()) {
            $this->error('代码生成器仅限平台管理员使用');
        }
    }


    /**
     * 列表
     *
     * @return \think\Response
     */
    public function index()
    {
        $data = $this->service->getList();
        $this->success($data);
    }



    /**
     * 获取所有的数据表
     *
     * @return \think\Response
     */
    public function getAllTable()
    {
        $params = $this->request->param(['table_name', 'table_comment']);
        $data = $this->service->getDatabaseTable($params);
        $this->success($data);
    }




    /**
     * 获取目标租户的菜单树
     *
     * @return \think\Response
     */
    public function menus()
    {
        $tenantId = (int) $this->request->param('tenant_id/d', 1);
        $data = $this->service->getTenantMenus($tenantId > 0 ? $tenantId : 1);
        $this->success($data);
    }

    /**
     * 获取目标租户的字典类型列表
     *
     * @return \think\Response
     */
    public function dictTypes()
    {
        $tenantId = (int) $this->request->param('tenant_id/d', 1);
        $data = $this->service->getTenantDictTypes($tenantId > 0 ? $tenantId : 1);
        $this->success($data);
    }

    /**
     * 获取编辑的数据
     *
     * @param  int  $id
     * @return \think\Response
     */
    public function edit($id)
    {
        $data = $this->service->edit($id);
        $this->success($data);
    }



    /**
     * 新增
     *
     * @return \think\Response
     */
    public function save(GeneratorValidate $generatorValidate)
    {
        $data = $generatorValidate->validated('add');
        $result = $this->service->save($data['table']);
        $result ? $this->success(['id' => $result], '导入成功') : $this->error('导入失败');
    }



    /**
     * 更新
     *
     * @param  int  $id
     * @return \think\Response
     */
    public function update($id, GeneratorValidate $generatorValidate)
    {
        $data = $generatorValidate->validated('edit');
        $result = $this->service->update($id, $data);
        $result ? $this->success('保存成功') : $this->error('保存失败');
    }



    /**
     * 删除
     *
     * @param  int  $id
     * @return \think\Response
     */
    public function delete($id)
    {
        $result = $this->service->delete($id);
        $result ? $this->success('删除成功') : $this->error('删除失败');
    }


    /**
     * 删除字段
     *
     * @param  int  $id
     * @return \think\Response
     */
    public function deleteFiled($id)
    {
        $result = $this->service->deleteFiled($id);
        $result ? $this->success('删除成功') : $this->error('删除失败');
    }


    /**
     * 生成代码
     *
     * @param  int  $id
     * @return \think\Response
     */
    public function makeCode($id)
    {
        $tenantId = (int) $this->request->param('tenant_id/d', 1);
        $result = $this->service->makeCode($id, $tenantId > 0 ? $tenantId : 1);
        $result ? $this->success($result, '生成成功') : $this->error('生成失败');
    }

    /**
     * 预览代码
     * @param  int  $id
     * @return \think\Response
     */
    public function preview($id)
    {
        $tenantId = (int) $this->request->param('tenant_id/d', 1);
        $result = $this->service->preview($id, $tenantId > 0 ? $tenantId : 1);
        $result ? $this->success($result) : $this->error($this->service->getError());
    }


    /**
     * 预览生成目录
     * 接收表单参数实时计算各文件的生成路径
     *
     * @return \think\Response
     */
    public function previewPath()
    {
        $params = $this->request->param();
        $result = $this->service->previewPath($params);
        $result !== false ? $this->success($result) : $this->error($this->service->getError());
    }


    /**
     * 下载文件
     * 
     */
    public function download()
    {
        $file = $this->request->param('file');
        if (empty($file)) {
            $this->error('文件不能为空');
        }
        $result = $this->service->download($file);
        if ($result) {
            return download($result, 'saasadmin-curd.zip');
        }
        return $this->error('下载失败');
    }
}
