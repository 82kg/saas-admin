import { Form, Input, Modal, Select, message } from 'antd';
import React, { useEffect, useState } from 'react';
import { save } from '@/api/system/dict';

interface DictFormProps {
  open: boolean;
  record?: any;
  onCancel: () => void;
  onSuccess: (model: Record<string, any>) => void;
}

const widgetOptions = [
  { label: '标签', value: 'tag' },
  { label: '徽标数', value: 'badge' },
  { label: '文本', value: 'text' },
];

/**
 * 字典新增/编辑弹窗表单
 *
 * @param props 组件属性
 * @returns 弹窗表单
 */
const DictForm: React.FC<DictFormProps> = ({ open, record, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!(record && record.id);
  const recordType = Form.useWatch('type', form);
  const isDictType = recordType === 'dict_type';
  const colorValue = Form.useWatch('color', form);

  // 打开弹窗时回填编辑数据或初始化默认值
  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (isEdit && record) {
      form.setFieldsValue({
        type: record.type,
        name: record.name,
        value: record.value,
        widget_type: record.widget_type || 'text',
        color: record.color || '',
        note: record.note || '',
      });
    } else {
      form.setFieldsValue({
        type: record?.type || 'dict_type',
        widget_type: 'text',
        color: '',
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
      const allValues = form.getFieldsValue(true);
      setSubmitting(true);
      const payload: Record<string, any> = {
        ...allValues,
        ...values,
        type: allValues.type || record?.type || 'dict_type',
        category: undefined,
      };
      if (isEdit) payload.id = record.id;
      const res = await save(payload);
      if (res.code === 1) {
        message.success(res.msg);
        // 回传保存的表单数据，供父组件判断分类/字典项类型以刷新列表
        onSuccess({ ...payload, id: isEdit ? record.id : undefined });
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
      title={isEdit ? '修改字典' : '添加字典'}
      open={open}
      width={580}
      confirmLoading={submitting}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onCancel}
    >
      <Form form={form} layout="vertical" style={{ padding: '8px 4px' }}>
        <Form.Item label="字典名称" name="name" rules={[{ required: true, message: '请输入字典名称' }]}>
          <Input placeholder="请输入字典名称" />
        </Form.Item>
        <Form.Item label="字典值" name="value" rules={[{ required: true, message: '请输入属性值' }]}>
          <Input placeholder="请输入字典值" />
        </Form.Item>
        {isDictType && (
          <Form.Item
            label="组件类型"
            name="widget_type"
            rules={[{ required: true, message: '请选择组件类型' }]}
          >
            <Select placeholder="请选择组件类型" options={widgetOptions} />
          </Form.Item>
        )}
        {!isDictType && (
          <Form.Item label="颜色">
            <Input
              placeholder="请输入颜色"
              value={colorValue}
              addonAfter={
                <input
                  type="color"
                  value={colorValue || '#000000'}
                  style={{ width: 30, height: 24, padding: 0, border: 'none', cursor: 'pointer' }}
                  onChange={(e) => form.setFieldValue('color', e.target.value)}
                />
              }
              onChange={(e) => form.setFieldValue('color', e.target.value)}
            />
          </Form.Item>
        )}
        <Form.Item label="备注" name="note">
          <Input.TextArea placeholder="请输入备注" autoSize={{ minRows: 2 }} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default DictForm;
