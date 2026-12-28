import { QuestionCircleOutlined } from '@ant-design/icons';
import {
  AutoComplete,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Tooltip,
  TreeSelect,
  message,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { save } from '@/api/system/menu';
import SIconSelect from '@/components/SIconSelect';
import { isURL } from '@/utils';

interface MenuFormProps {
  open: boolean;
  record?: any;
  treeData: any[];
  onCancel: () => void;
  onSuccess: () => void;
}

/**
 * 菜单新增/编辑弹窗表单
 *
 * @param props 组件属性
 * @returns 弹窗表单
 */
const MenuForm: React.FC<MenuFormProps> = ({ open, record, treeData, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!(record && record.id);
  const recordId = isEdit ? record.id : undefined;
  const type = Form.useWatch('type', form);
  const openType = Form.useWatch('open_type', form);

  // 打开弹窗时回填编辑数据或初始化默认值
  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (isEdit && record) {
      // 列表页直接传入菜单行数据，无需再请求详情
      form.setFieldsValue({
        pid: record.pid,
        type: record.type,
        open_type: record.open_type,
        title: record.title,
        path: record.path,
        component: record.component,
        link_url: record.link_url,
        rules: record.rules,
        active_key: record.active_key,
        sort: record.sort,
        icon: record.icon,
        hidden: record.hidden,
        hide_children: record.hide_children,
      });
    } else {
      form.setFieldsValue({
        pid: record?.pid ?? 0,
        type: 0,
        open_type: 0,
        hidden: 0,
        hide_children: 0,
        sort: 1,
      });
    }
  }, [open, record]);

  /**
   * 提交表单
   *
   * @returns Promise<void>
   */
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      // validateFields 只返回已挂载字段，这里补充未挂载字段的默认值（如默认 open_type）
      const allValues = form.getFieldsValue(true);
      setSubmitting(true);
      const payload: Record<string, any> = { ...allValues, ...values };
      if (payload.open_type === undefined) payload.open_type = 0;
      if (payload.type === undefined) payload.type = 0;
      // 内链页面组件固定为 Iframe
      if (payload.open_type == 1) {
        payload.component = 'Iframe';
      }
      if (isEdit) payload.id = recordId;
      const res = await save(payload);
      if (res.code === 1) {
        message.success(res.msg);
        onSuccess();
      } else {
        message.error(res.msg);
      }
    } catch {
      // 校验失败
    } finally {
      setSubmitting(false);
    }
  };

  const labelText = openType == 2 ? '外链地址' : '路由地址';
  const isType = (t: number) => type === t;

  return (
    <Modal
      title={isEdit ? '修改菜单' : '添加菜单'}
      open={open}
      width={710}
      confirmLoading={submitting}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onCancel}
    >
      <Form form={form} layout="vertical" style={{ padding: '10px 8px' }}>
        <Form.Item label="上级菜单" name="pid" rules={[{ required: true, message: '请选择上级菜单' }]}>
          <TreeSelect
            treeData={treeData}
            fieldNames={{ label: 'title', value: 'id', children: 'children' }}
            treeNodeFilterProp="title"
            placeholder="请选择上级菜单"
            showSearch
            allowClear
          />
        </Form.Item>
        <Form.Item label="菜单类型" name="type" rules={[{ required: true }]}>
          <Radio.Group>
            <Radio value={0}>目录</Radio>
            <Radio value={1}>菜单</Radio>
            <Radio value={2}>权限</Radio>
          </Radio.Group>
        </Form.Item>
        {isType(1) && (
          <Form.Item label="打开方式" name="open_type">
            <Radio.Group>
              <Radio value={0}>组件</Radio>
              <Radio value={1}>内链</Radio>
              <Radio value={2}>外链</Radio>
            </Radio.Group>
          </Form.Item>
        )}
        <Form.Item label="菜单名称" name="title" rules={[{ required: true, message: '请输入菜单名称' }]}>
          <Input placeholder="请输入菜单名称" />
        </Form.Item>
        {!isType(2) && (
          <Form.Item
            label={labelText}
            name="path"
            rules={[
              { required: true, message: `请输入${labelText}` },
              {
                validator: (_, value) => {
                  if (openType == 2 && value && !isURL(value)) {
                    return Promise.reject(new Error('请输入有效的URL地址'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input placeholder={`请输入${labelText}`} />
          </Form.Item>
        )}
        {isType(0) && (
          <Form.Item
            label={
              <span>
                路由组件{' '}
                <Tooltip title="目录可选 Layout（带布局）或 RouteView（空路由出口）；菜单填写组件路径如 system/menu/index">
                  <QuestionCircleOutlined style={{ color: '#999' }} />
                </Tooltip>
              </span>
            }
            name="component"
            rules={[{ required: true, message: '请输入路由组件' }]}
          >
            <AutoComplete
              options={[{ value: 'Layout' }, { value: 'RouteView' }]}
              placeholder="请输入路由组件"
            />
          </Form.Item>
        )}
        {isType(1) && openType == 0 && (
          <Form.Item
            label="路由组件"
            name="component"
            rules={[{ required: true, message: '请输入路由组件' }]}
          >
            <Input placeholder="请输入路由组件，例如 system/menu/index" />
          </Form.Item>
        )}
        {openType == 1 && (
          <Form.Item
            label="内链地址"
            name="link_url"
            rules={[
              { required: true, message: '请输入链接地址' },
              { type: 'url', message: '请输入有效的URL地址' },
            ]}
          >
            <Input placeholder="请输入内链地址" />
          </Form.Item>
        )}
        {isType(2) && (
          <Form.Item
            label={
              <span>
                权限节点{' '}
                <Tooltip title="输入格式：模块:控制器:方法">
                  <QuestionCircleOutlined style={{ color: '#999' }} />
                </Tooltip>
              </span>
            }
            name="rules"
            rules={[{ required: true, message: '请输入权限节点' }]}
          >
            <Input placeholder="请输入权限节点" />
          </Form.Item>
        )}
        {!isType(2) && openType == 0 && (
          <Form.Item
            label={
              <span>
                高亮导航{' '}
                <Tooltip title="访问当前页面时，指定某个菜单处于高亮状态">
                  <QuestionCircleOutlined style={{ color: '#999' }} />
                </Tooltip>
              </span>
            }
            name="active_key"
          >
            <Input placeholder="请输入高亮导航的完整路由地址" />
          </Form.Item>
        )}
        <Form.Item label="菜单排序" name="sort">
          <InputNumber max={9999} min={1} placeholder="请输入菜单排序" style={{ width: '100%' }} />
        </Form.Item>
        {!isType(2) && (
          <Form.Item label="菜单图标" name="icon">
            <SIconSelect />
          </Form.Item>
        )}
        {!isType(2) && (
          <Form.Item label="是否显示" name="hidden">
            <Radio.Group>
              <Radio value={0}>显示</Radio>
              <Radio value={1}>隐藏</Radio>
            </Radio.Group>
          </Form.Item>
        )}
        {!isType(2) && openType == 0 && (
          <Form.Item label="隐藏子菜单" name="hide_children">
            <Radio.Group>
              <Radio value={1}>是</Radio>
              <Radio value={0}>否</Radio>
            </Radio.Group>
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
};

export default MenuForm;
