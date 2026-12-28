import { Form, Input, Modal, Select, FormInstance, message } from 'antd';
import React, { useEffect, useState } from 'react';
import { getEdit, save } from '@/api/system/user';
import SUpload from '@/components/SUpload';
import SSelectDept from '@/components/SSelectDept';

interface UserFormProps {
  open: boolean;
  record?: any;
  role: Array<{ id: any; name: string }>;
  department: any[];
  onCancel: () => void;
  onSuccess: () => void;
}

/**
 * 用户新增/编辑弹窗表单
 *
 * @param props 组件属性
 * @returns 弹窗表单
 */
const UserForm: React.FC<UserFormProps> = ({ open, record, role, department, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!(record && record.id);
  const recordId = isEdit ? record.id : undefined;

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
              username: res.data.username,
              realname: res.data.realname,
              phone: res.data.phone,
              email: res.data.email,
              roles: res.data.roles || [],
              dept_id: res.data.dept_id,
              avatar: res.data.avatar,
            });
          }
        })
        .finally(() => setLoading(false));
    } else {
      form.setFieldsValue({ avatar: '' });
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
      if (isEdit) payload.id = recordId;
      const res = await save(payload);
      if (res.code === 1) {
        message.success(res.msg);
        onSuccess();
      } else {
        message.error(res.msg);
      }
    } catch {
      // 表单校验失败，不处理
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={isEdit ? '修改用户' : '添加用户'}
      open={open}
      width={660}
      confirmLoading={submitting}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onCancel}
    >
      <Form form={form} layout="vertical" style={{ padding: '12px 8px' }} disabled={loading}>
        <Form.Item
          label="用户名"
          name="username"
          rules={[{ required: true, message: '请输入用户名' }]}
        >
          <Input placeholder="请输入用户名" readOnly={isEdit} />
        </Form.Item>
        <Form.Item label="姓名" name="realname" rules={[{ required: true, message: '请输入姓名' }]}>
          <Input placeholder="请输入姓名" />
        </Form.Item>
        <Form.Item label="手机号码" name="phone">
          <Input placeholder="请输入手机号码" />
        </Form.Item>
        <Form.Item label="邮箱" name="email">
          <Input placeholder="请输入邮箱" />
        </Form.Item>
        <Form.Item label="角色" name="roles" rules={[{ required: true, message: '请选择角色' }]}>
          <Select
            mode="multiple"
            allowClear
            placeholder="请选择角色"
            options={role.map(item => ({ label: item.name, value: item.id }))}
          />
        </Form.Item>
        <Form.Item label="部门" name="dept_id" rules={[{ required: true, message: '请选择部门' }]}>
          <SSelectDept treeData={department} />
        </Form.Item>
        <Form.Item label="头像" name="avatar">
          <SUpload showType="avatar" />
        </Form.Item>
        {!isEdit && (
          <div style={{ marginLeft: 8, color: 'rgb(255, 85, 0)' }}>初始密码：123456</div>
        )}
      </Form>
    </Modal>
  );
};

export default UserForm;
