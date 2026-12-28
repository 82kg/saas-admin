import { DatePicker, Form, Input, InputNumber, Modal, Select, message } from 'antd';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { getTenantRead, saveTenant } from '@/api/platform/tenant';

interface TenantFormProps {
  open: boolean;
  record?: any;
  onCancel: () => void;
  onSuccess: () => void;
}

/**
 * 租户开通/编辑弹窗表单
 *
 * @param props 组件属性
 * @returns 弹窗表单
 */
const TenantForm: React.FC<TenantFormProps> = ({ open, record, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!(record && record.id);
  const recordId = isEdit ? record.id : undefined;

  // 打开时加载编辑数据或初始化
  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (isEdit && recordId) {
      setLoading(true);
      getTenantRead(recordId)
        .then((res) => {
          if (res?.code === 1 && res.data) {
            const data = res.data;
            form.setFieldsValue({
              code: data.code,
              name: data.name,
              contact_name: data.contact_name,
              contact_phone: data.contact_phone,
              status: data.status,
              // 到期时间 0 表示永久，回填时留空
              expire_time: data.expire_time
                ? dayjs(Number(data.expire_time) * 1000)
                : undefined,
              max_user: data.max_user,
              remark: data.remark,
            });
          }
        })
        .finally(() => setLoading(false));
    } else {
      form.setFieldsValue({
        status: 1,
        max_user: 0,
      });
    }
  }, [open, recordId]);

  /**
   * 提交表单：把到期日期转换为后端秒级时间戳
   *
   * @returns Promise<void>
   */
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      const payload: Record<string, any> = {
        ...values,
        expire_time: values.expire_time ? dayjs(values.expire_time).unix() : 0,
      };
      if (isEdit) payload.id = recordId;
      const res = await saveTenant(payload);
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
      title={isEdit ? '修改租户' : '开通租户'}
      open={open}
      width={540}
      confirmLoading={submitting}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onCancel}
    >
      <Form form={form} layout="vertical" disabled={loading}>
        <Form.Item
          label="租户编码"
          name="code"
          rules={[{ required: true, message: '请输入租户编码' }]}
          extra={isEdit ? '租户编码创建后不可修改' : '只能包含字母、数字、下划线'}
        >
          <Input placeholder="字母、数字、下划线" disabled={isEdit} />
        </Form.Item>
        <Form.Item label="租户名称" name="name" rules={[{ required: true, message: '请输入租户名称' }]}>
          <Input placeholder="请输入租户名称" />
        </Form.Item>
        <Form.Item label="联系人" name="contact_name">
          <Input placeholder="请输入联系人" />
        </Form.Item>
        <Form.Item label="联系电话" name="contact_phone">
          <Input placeholder="请输入联系电话" />
        </Form.Item>
        <Form.Item label="状态" name="status">
          <Select
            placeholder="请选择状态"
            options={[
              { value: 1, label: '启用' },
              { value: 2, label: '停用' },
            ]}
          />
        </Form.Item>
        <Form.Item label="到期时间" name="expire_time" extra="留空表示永久有效">
          <DatePicker
            style={{ width: '100%' }}
            format="YYYY-MM-DD"
            placeholder="请选择到期时间（留空为永久）"
          />
        </Form.Item>
        <Form.Item label="用户上限" name="max_user">
          <InputNumber min={0} placeholder="0 为不限" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="备注" name="remark">
          <Input.TextArea placeholder="请输入备注" rows={3} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TenantForm;
