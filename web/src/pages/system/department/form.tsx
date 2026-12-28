import { Form, Input, InputNumber, Modal, TreeSelect, message } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { getEdit, save } from '@/api/system/department';
import SSelectUser from '@/components/SSelectUser';

interface DepartmentFormProps {
  open: boolean;
  record?: any;
  treeData: any[];
  onCancel: () => void;
  onSuccess: () => void;
}

/**
 * 部门新增/编辑弹窗表单
 *
 * @param props 组件属性
 * @returns 弹窗表单
 */
const DepartmentForm: React.FC<DepartmentFormProps> = ({ open, record, treeData, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!(record && record.id);
  const recordId = isEdit ? record.id : undefined;

  // 表单父级部门树：添加虚拟根节点
  const parentTreeData = useMemo(() => {
    const root = {
      id: 0,
      value: 0,
      title: '顶级部门',
      children: (treeData || []).map(item => ({
        ...item,
        title: item.name || item.title,
        value: item.id,
      })),
    };
    return [root];
  }, [treeData]);

  // 打开时加载编辑数据或初始化
  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (isEdit && recordId) {
      setLoading(true);
      getEdit(recordId)
        .then((res) => {
          if (res?.code === 1 && res.data) {
            form.setFieldsValue({
              parent_id: res.data.parent_id,
              name: res.data.name,
              leader_id: res.data.leader_id,
              sort: res.data.sort,
            });
          }
        })
        .finally(() => setLoading(false));
    } else {
      form.setFieldsValue({
        parent_id: record?.parent_id ?? 0,
        sort: 1,
      });
    }
  }, [open, recordId]);

  /**
   * 提交表单
   *
   * @returns Promise<void>
   */
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      const payload: Record<string, any> = {
        parent_id: values.parent_id,
        name: values.name,
        leader_id: values.leader_id !== undefined && values.leader_id !== null ? String(values.leader_id) : '',
        sort: values.sort,
      };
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

  return (
    <Modal
      title={isEdit ? '修改部门' : '添加部门'}
      open={open}
      width={560}
      confirmLoading={submitting}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onCancel}
    >
      <Form form={form} layout="vertical" disabled={loading} style={{ padding: '8px 4px' }}>
        <Form.Item
          label="上级部门"
          name="parent_id"
          rules={[{ required: true, message: '请选择上级部门' }]}
        >
          <TreeSelect
            treeData={parentTreeData}
            fieldNames={{ label: 'title', value: 'id', children: 'children' }}
            treeNodeFilterProp="title"
            placeholder="请选择上级部门"
            showSearch
          />
        </Form.Item>
        <Form.Item label="部门名称" name="name" rules={[{ required: true, message: '请输入部门名称' }]}>
          <Input placeholder="请输入部门名称" />
        </Form.Item>
        <Form.Item label="负责人" name="leader_id">
          <SSelectUser placeholder="请选择部门负责人" />
        </Form.Item>
        <Form.Item label="排序" name="sort">
          <InputNumber max={9999} min={1} placeholder="请输入排序" style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default DepartmentForm;
