import { Form, Input, Modal, Select, message } from 'antd';
import React, { useEffect, useState } from 'react';
import { getEdit, save } from '@/api/system/role';
import { getDeptList } from '@/api/system/department';
import SSelectDept from '@/components/SSelectDept';

interface RoleFormProps {
  open: boolean;
  record?: any;
  onCancel: () => void;
  onSuccess: () => void;
}

const dataRangeOptions = [
  { value: 1, label: '全部' },
  { value: 2, label: '自定义数据' },
  { value: 3, label: '本人数据' },
  { value: 4, label: '部门数据' },
  { value: 5, label: '部门及以下数据' },
];

/**
 * 角色新增/编辑弹窗表单
 *
 * @param props 组件属性
 * @returns 弹窗表单
 */
const RoleForm: React.FC<RoleFormProps> = ({ open, record, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [treeData, setTreeData] = useState<any[]>([]);
  const isEdit = !!(record && record.id);
  const recordId = isEdit ? record.id : undefined;
  const dataRange = Form.useWatch('data_range', form);

  // 加载部门树
  useEffect(() => {
    getDeptList()
      .then((res) => {
        if (res?.code === 1) setTreeData(res.data || []);
      })
      .catch(() => {});
  }, []);

  // 打开时加载编辑数据或重置表单
  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (isEdit && recordId) {
      setLoading(true);
      getEdit(recordId)
        .then((res) => {
          if (res?.code === 1 && res.data) {
            form.setFieldsValue({
              name: res.data.name,
              role_key: res.data.role_key,
              data_range: res.data.data_range,
              departments: res.data.departments || [],
              note: res.data.note,
            });
          }
        })
        .finally(() => setLoading(false));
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
      const payload: Record<string, any> = { ...values };
      if (payload.data_range != 2) {
        payload.departments = [];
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

  return (
    <Modal
      title={isEdit ? '修改角色' : '添加角色'}
      open={open}
      width={540}
      confirmLoading={submitting}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onCancel}
    >
      <Form form={form} layout="vertical" disabled={loading}>
        <Form.Item label="角色名称" name="name" rules={[{ required: true, message: '请输入角色名称' }]}>
          <Input placeholder="请输入角色名称" />
        </Form.Item>
        <Form.Item label="权限标识" name="role_key" rules={[{ required: true, message: '请输入权限标识' }]}>
          <Input placeholder="请输入权限标识" />
        </Form.Item>
        <Form.Item label="数据范围" name="data_range" rules={[{ required: true, message: '请选择数据范围' }]}>
          <Select placeholder="请选择数据范围" options={dataRangeOptions} />
        </Form.Item>
        {dataRange == 2 && (
          <Form.Item
            label="部门团队"
            name="departments"
            rules={[{ required: true, message: '请选择部门' }]}
          >
            <SSelectDept treeData={treeData} treeCheckable placeholder="请选择部门" />
          </Form.Item>
        )}
        <Form.Item label="备注" name="note">
          <Input.TextArea placeholder="请输入备注" rows={3} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default RoleForm;
