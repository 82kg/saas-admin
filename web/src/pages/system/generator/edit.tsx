import { QuestionCircleOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Checkbox,
  Form,
  Input,
  Modal,
  Radio,
  Select,
  Space,
  Table,
  Tabs,
  Tooltip,
  TreeSelect,
  message,
} from 'antd';
import { history, useParams } from '@umijs/max';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteFiled,
  getEdit,
  getGeneratorDictTypes,
  getGeneratorMenus,
  previewPath,
  update,
} from '@/api/system/generator';
import { getTenantList } from '@/api/platform/tenant';
import PathPreview, { PathItem } from './components/PathPreview';
import useGenerator from './useGenerator';
import type { ColumnsType } from 'antd/es/table';

interface FieldRow {
  id: number | string;
  table_id: number | string;
  name: string;
  comment: string;
  type: string;
  is_required: number;
  is_insert: number;
  is_list: number;
  is_search: number;
  search_type: string;
  show_type: string;
  dict_type: string;
  [key: string]: any;
}

const searchTypeOptions = [
  { label: '等于', value: '=' },
  { label: '模糊查询', value: 'like' },
  { label: '时间范围', value: 'between time' },
  { label: '范围查询', value: 'between' },
  { label: 'IN查询', value: 'in' },
  { label: '不等于', value: '!=' },
  { label: '大于', value: '>' },
  { label: '大于等于', value: '>=' },
  { label: '小于', value: '<' },
  { label: '小于等于', value: '<=' },
];

const showTypeOptions = [
  { label: '文本框', value: 'input' },
  { label: '文本域', value: 'textarea' },
  { label: '下拉框', value: 'select' },
  { label: '单选框', value: 'radio' },
  { label: '复选框', value: 'checkbox' },
  { label: '日期控件', value: 'datePicker' },
  { label: '富文本控件', value: 'editor' },
];

/**
 * 代码生成配置页
 *
 * @returns 页面元素
 */
const GeneratorEditPage: React.FC = () => {
  const params = useParams<{ id: string }>();
  const { generatorCode } = useGenerator(false);
  const [form] = Form.useForm();
  const [tabsKey, setTabsKey] = useState('1');
  const [loading, setLoading] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [generatorLoading, setGeneratorLoading] = useState(false);
  const [tableData, setTableData] = useState<FieldRow[]>([]);
  const formRef = useRef(form);

  const [targetTenantId, setTargetTenantId] = useState<number>(1);
  const [tenantOptions, setTenantOptions] = useState<Array<{ label: string; value: number }>>([
    { label: '默认租户', value: 1 },
  ]);
  const [treeData, setTreeData] = useState<any[]>([]);
  const [dictTypeOptions, setDictTypeOptions] = useState<any[]>([]);

  const [pathList, setPathList] = useState<PathItem[]>([]);
  const [pathLoading, setPathLoading] = useState(false);
  const [pathLoaded, setPathLoaded] = useState(false);
  const [pathConfirmed, setPathConfirmed] = useState(false);

  const generateType = Form.useWatch('generate_type', form);

  /**
   * 加载目标租户的字典类型
   *
   * @returns void
   */
  const loadDictTypes = () => {
    getGeneratorDictTypes({ tenant_id: targetTenantId })
      .then((res) => {
        if (res?.code === 1) {
          setDictTypeOptions((res.data || []).map((item: any) => ({ label: item.name, value: item.value })));
        }
      })
      .catch(() => {});
  };

  /**
   * 加载目标租户的菜单树
   *
   * @returns void
   */
  const loadMenus = () => {
    getGeneratorMenus({ tenant_id: targetTenantId })
      .then((res) => {
        if (res?.code === 1) {
          const mapNode = (nodes: any[]): any[] =>
            (nodes || []).map(node => ({
              ...node,
              title: node.title,
              value: node.id,
              children: node.children ? mapNode(node.children) : undefined,
            }));
          setTreeData([
            {
              value: 0,
              title: '顶级菜单',
              children: mapNode(res.data || []),
            },
          ]);
        }
      })
      .catch(() => {});
  };

  /**
   * 加载租户下拉选项
   *
   * @returns void
   */
  const loadTenants = () => {
    getTenantList({ page: 1, pageSize: 100 })
      .then((res) => {
        const list = res?.data?.data || [];
        if (list.length > 0) {
          setTenantOptions(
            list.map((item: any) => ({
              label: `${item.name}（${item.code}）`,
              value: item.id,
            })),
          );
        }
      })
      .catch(() => {});
  };

  /**
   * 加载生成配置详情
   *
   * @returns void
   */
  const loadData = () => {
    const id = params.id as string;
    setLoading(true);
    getEdit(id)
      .then((res) => {
        if (res?.code === 1 && res.data) {
          const data = res.data;
          const formKeys = [
            'id',
            'table_name',
            'table_comment',
            'generate_type',
            'module_name',
            'class_dir',
            'menu_pid',
            'menu_name',
            'menu_type',
            'delete_type',
          ];
          const values: Record<string, any> = {};
          formKeys.forEach(key => {
            if (data[key] !== undefined) values[key] = data[key];
          });
          form.setFieldsValue(values);
          setTableData(data.table_column || []);
          setPathConfirmed(Number(data.generate_type) === 1);
        }
      })
      .finally(() => setLoading(false));
  };

  // 初始化
  useEffect(() => {
    loadTenants();
    loadMenus();
    loadDictTypes();
    loadData();
  }, []);

  // 切换目标租户时刷新菜单树与字典类型
  useEffect(() => {
    if (targetTenantId) {
      loadMenus();
      loadDictTypes();
    }
  }, [targetTenantId]);

  /**
   * 刷新生成目录预览
   *
   * @returns Promise<void>
   */
  const refreshPath = async () => {
    const formValues = form.getFieldsValue();
    // 非生成到模块（或未确认）、关键字段为空时后端无法计算路径，直接清空展示
    if (
      Number(formValues.generate_type) !== 1 ||
      !pathConfirmed ||
      !formValues.table_name ||
      !formValues.module_name
    ) {
      setPathList([]);
      return;
    }
    if (!pathLoaded) setPathLoading(true);
    try {
      const res = await previewPath({
        table_name: formValues.table_name,
        table_comment: formValues.table_comment,
        module_name: formValues.module_name,
        class_dir: formValues.class_dir,
        generate_type: formValues.generate_type,
        delete_type: formValues.delete_type,
        menu_type: formValues.menu_type,
        menu_name: formValues.menu_name,
        menu_pid: formValues.menu_pid,
      });
      setPathList(res?.code === 1 ? res.data || [] : []);
    } catch {
      setPathList([]);
    } finally {
      setPathLoading(false);
      setPathLoaded(true);
    }
  };

  // 生成方式切到「生成到模块」时二次确认
  const onGenerateTypeChange = (e: any) => {
    if (e.target.value == 1) {
      Modal.confirm({
        title: '温馨提示',
        content: '生成到模块方式如遇同名文件会覆盖旧文件，确定要选择此方式吗？',
        onOk: () => {
          setPathConfirmed(true);
          setTimeout(refreshPath, 0);
        },
        onCancel: () => {
          form.setFieldValue('generate_type', 0);
          setPathConfirmed(false);
          setPathList([]);
        },
      });
    } else {
      setPathConfirmed(false);
      setPathList([]);
    }
  };

  // 表单关键字段变化时刷新目录预览
  useEffect(() => {
    if (pathConfirmed) {
      const timer = setTimeout(refreshPath, 300);
      return () => clearTimeout(timer);
    }
  }, [
    generateType,
    pathConfirmed,
    tableData,
  ]);

  /**
   * 删除字段
   *
   * @param id 字段记录 id
   * @param index 字段索引
   * @returns Promise<void>
   */
  const handleDeleteField = async (id: string | number, index: number) => {
    Modal.confirm({
      title: '确定要删除吗？',
      onOk: async () => {
        const res = await deleteFiled(id);
        if (res.code === 1) {
          message.success(res.msg);
          setTableData(prev => prev.filter((_, i) => i !== index));
        } else {
          message.error(res.msg);
        }
      },
    });
  };

  /**
   * 保存配置
   *
   * @param isGenerator 是否为生成代码前的保存
   * @returns Promise<any>
   */
  const onSubmit = async (isGenerator?: boolean): Promise<any> => {
    const values = await form.validateFields();
    const data = {
      ...form.getFieldsValue(),
      ...values,
      column: tableData,
    };
    if (!isGenerator) setSpinning(true);
    try {
      const res = await update(data);
      if (res.code === 1) {
        if (!isGenerator) message.success(res.msg);
        else return res;
        if (!isGenerator) history.back();
      } else {
        message.error(res.msg);
      }
      return res;
    } finally {
      setSpinning(false);
    }
  };

  /**
   * 保存并生成代码
   *
   * @returns Promise<void>
   */
  const handleGenerator = async () => {
    setGeneratorLoading(true);
    try {
      const res = await onSubmit(true);
      if (res?.code === 1) {
        generatorCode(form.getFieldValue('id'), { tenant_id: targetTenantId });
      } else {
        message.error(res?.msg || '生成失败');
      }
    } catch {
      setTabsKey('1');
    } finally {
      setGeneratorLoading(false);
    }
  };

  /**
   * 更新字段某列的值
   *
   * @param index 行索引
   * @param key 字段名
   * @param value 新值
   * @returns void
   */
  const updateField = (index: number, key: string, value: any) => {
    setTableData(prev =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  };

  // 字段管理表格列定义
  const fieldColumns: ColumnsType<FieldRow> = useMemo(
    () => [
      { title: '字段列名', dataIndex: 'name', width: 130 },
      {
        title: '字段描述',
        dataIndex: 'comment',
        width: 200,
        render: (value, _record, index) => (
          <Input
            value={value}
            style={{ width: 160 }}
            onChange={(e) => updateField(index, 'comment', e.target.value)}
          />
        ),
      },
      { title: '字段类型', dataIndex: 'type', width: 100 },
      ...(['is_required', 'is_insert', 'is_list', 'is_search'] as const).map(key => ({
        title:
          key === 'is_required'
            ? '必填'
            : key === 'is_insert'
              ? '插入'
              : key === 'is_list'
                ? '列表'
                : '查询',
        dataIndex: key,
        width: 70,
        render: (_: any, _record: FieldRow, index: number) => (
          <Checkbox
            checked={!!tableData[index]?.[key]}
            onChange={(e) => updateField(index, key, e.target.checked ? 1 : 0)}
          />
        ),
      })),
      {
        title: '查询方式',
        dataIndex: 'search_type',
        width: 130,
        render: (value, _record, index) => (
          <Select
            allowClear
            style={{ width: '100%' }}
            placeholder="请选择"
            value={value}
            options={searchTypeOptions}
            onChange={(v) => updateField(index, 'search_type', v)}
          />
        ),
      },
      {
        title: '组件类型',
        dataIndex: 'show_type',
        width: 140,
        render: (value, _record, index) => (
          <Select
            allowClear
            style={{ width: '100%' }}
            placeholder="请选择"
            value={value}
            options={showTypeOptions}
            onChange={(v) => updateField(index, 'show_type', v)}
          />
        ),
      },
      {
        title: (
          <span>
            字典类型{' '}
            <Tooltip title="表单页中下拉框、单选框、复选框的选项数据；列表页会将字段自动转换为字典名称显示">
              <QuestionCircleOutlined style={{ color: '#999' }} />
            </Tooltip>
          </span>
        ),
        dataIndex: 'dict_type',
        width: 200,
        render: (value, _record, index) => (
          <Select
            allowClear
            style={{ width: '100%' }}
            placeholder="请选择"
            value={value}
            options={dictTypeOptions}
            onChange={(v) => updateField(index, 'dict_type', v)}
          />
        ),
      },
      {
        title: '操作',
        dataIndex: 'action',
        width: 80,
        render: (_, record, index) => (
          <Button
            type="link"
            danger
            size="small"
            onClick={() => handleDeleteField(record.id, index)}
          >
            删除
          </Button>
        ),
      },
    ],
    [tableData, dictTypeOptions],
  );

  return (
    <Card
      title={
        <Space>
          <Button size="small" onClick={() => history.back()}>
            返回
          </Button>
          生成配置
        </Space>
      }
    >
      <Form
        form={form}
        ref={formRef as any}
        layout="vertical"
        disabled={loading}
        style={{ maxWidth: 560 }}
        initialValues={{
          generate_type: 0,
          module_name: 'adminapi',
          class_dir: '',
          menu_pid: 0,
          menu_name: '',
          menu_type: 1,
          delete_type: 0,
        }}
      >
        <Tabs activeKey={tabsKey} onChange={setTabsKey}>
          <Tabs.TabPane key="1" tab="生成配置">
            <div style={{ position: 'relative' }}>
              <Form.Item label="目标租户" required>
                <Select
                  value={targetTenantId}
                  options={tenantOptions}
                  placeholder="请选择目标租户"
                  onChange={(value) => setTargetTenantId(value)}
                />
              </Form.Item>
              <Form.Item
                label="表名称"
                name="table_name"
                rules={[{ required: true, message: '请输入表名称' }]}
              >
                <Input placeholder="请输入表名称" />
              </Form.Item>
              <Form.Item
                label="表描述"
                name="table_comment"
                rules={[{ required: true, message: '请输入表描述' }]}
              >
                <Input placeholder="请输入表描述" />
              </Form.Item>
              <Form.Item
                label="应用目录"
                name="module_name"
                extra="生成文件所在应用"
                rules={[{ required: true, message: '请输入模块名' }]}
              >
                <Input placeholder="请输入应用目录" />
              </Form.Item>
              <Form.Item
                label="模块目录"
                name="class_dir"
                extra="生成文件所在目录名；例：填写test，则控制器文件生成在app/应用目录/controller/test文件夹下。"
                rules={[{ required: true, message: '请输入类目录' }]}
              >
                <Input placeholder="请输入模块目录" />
              </Form.Item>
              <Form.Item
                label="生成方式"
                name="generate_type"
                rules={[{ required: true, message: '请选择生成方式' }]}
              >
                <Radio.Group onChange={onGenerateTypeChange}>
                  <Radio value={0}>压缩包下载</Radio>
                  <Radio value={1}>生成到模块</Radio>
                </Radio.Group>
              </Form.Item>
              <Form.Item
                label="删除方式"
                name="delete_type"
                rules={[{ required: true, message: '请选择删除方式' }]}
              >
                <Radio.Group>
                  <Radio value={0}>真删除</Radio>
                  <Radio value={1}>软删除</Radio>
                </Radio.Group>
              </Form.Item>
              <Form.Item
                label="父级菜单"
                name="menu_pid"
                rules={[{ required: true, message: '请选择父级菜单' }]}
              >
                <TreeSelect
                  treeData={treeData}
                  fieldNames={{ label: 'title', value: 'value', children: 'children' }}
                  treeNodeFilterProp="title"
                  showSearch
                  placeholder="请选择父级菜单"
                />
              </Form.Item>
              <Form.Item
                label="菜单名称"
                name="menu_name"
                rules={[{ required: true, message: '请输入菜单名称' }]}
              >
                <Input placeholder="请输入菜单名称" />
              </Form.Item>
              <Form.Item
                label="菜单构建"
                name="menu_type"
                extra="自动构建：自动执行生成菜单sql。手动添加：自行添加菜单。"
                rules={[{ required: true, message: '请选择菜单构建方式' }]}
              >
                <Radio.Group>
                  <Radio value={1}>自动构建</Radio>
                  <Radio value={0}>手动添加</Radio>
                </Radio.Group>
              </Form.Item>
              {pathConfirmed && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: -360,
                    width: 340,
                    padding: 16,
                    background: '#fafafa',
                    border: '1px solid #f0f0f0',
                    borderRadius: 8,
                    height: '100%',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <PathPreview list={pathList} loading={pathLoading} />
                </div>
              )}
            </div>
          </Tabs.TabPane>
          <Tabs.TabPane key="2" tab="字段管理">
            <Table<FieldRow>
              rowKey="id"
              columns={fieldColumns}
              dataSource={tableData}
              pagination={false}
              scroll={{ x: 1300 }}
              size="small"
            />
          </Tabs.TabPane>
        </Tabs>
        <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
          <Button loading={spinning} onClick={() => onSubmit(false)}>
            保存
          </Button>
          <Button type="primary" loading={generatorLoading} onClick={handleGenerator}>
            生成代码
          </Button>
        </div>
      </Form>
    </Card>
  );
};

export default GeneratorEditPage;
