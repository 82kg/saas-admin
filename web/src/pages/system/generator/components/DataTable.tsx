import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Form, Input, Modal, message } from 'antd';
import { history } from '@umijs/max';
import React, { useRef, useState } from 'react';
import { getAllTable, save } from '@/api/system/generator';

interface DataTableModalProps {
  open: boolean;
  multiple?: boolean;
  onCancel: () => void;
  onSuccess?: () => void;
}

/**
 * 选择数据表导入弹窗：搜索数据库表并多选导入生成配置
 *
 * @param props 组件属性
 * @returns 弹窗元素
 */
const DataTableModal: React.FC<DataTableModalProps> = ({ open, multiple = true, onCancel, onSuccess }) => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const [query, setQuery] = useState<{ table_name?: string; table_comment?: string }>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  /**
   * 提交导入
   *
   * @returns Promise<void>
   */
  const handleOk = async () => {
    if (selectedRowKeys.length === 0) {
      message.error('请选择表');
      return;
    }
    setSubmitting(true);
    try {
      const data = {
        table: selectedRows.map((item: any) => ({
          table_name: item.name,
          table_comment: item.comment,
        })),
      };
      const res = await save(data);
      if (res.code === 1) {
        message.success(res.msg);
        setSelectedRowKeys([]);
        setSelectedRows([]);
        onSuccess?.();
        onCancel();
        history.push(`/platform/generator/${res.data.id}`);
      } else {
        message.error(res.msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * 重置查询条件并刷新
   *
   * @returns void
   */
  const handleReset = () => {
    setQuery({});
    setSelectedRowKeys([]);
    setSelectedRows([]);
    actionRef.current?.reload();
  };

  const columns: ProColumns<any>[] = [
    { title: '表名称', dataIndex: 'name', width: 280 },
    { title: '表描述', dataIndex: 'comment' },
    { title: '创建时间', dataIndex: 'create_time', width: 180 },
  ];

  return (
    <Modal
      title="选择表"
      open={open}
      width={800}
      confirmLoading={submitting}
      destroyOnHidden
      onOk={handleOk}
      onCancel={() => {
        setSelectedRowKeys([]);
        setSelectedRows([]);
        onCancel();
      }}
    >
      <div style={{ height: 450 }}>
        <Form layout="inline" style={{ padding: '10px 20px' }} onFinish={() => actionRef.current?.reload()}>
          <Form.Item label="表名称">
            <Input
              allowClear
              placeholder="请输入表名称搜索"
              value={query.table_name}
              onChange={(e) => setQuery(prev => ({ ...prev, table_name: e.target.value }))}
            />
          </Form.Item>
          <Form.Item label="表描述">
            <Input
              allowClear
              placeholder="请输入表描述搜索"
              value={query.table_comment}
              onChange={(e) => setQuery(prev => ({ ...prev, table_comment: e.target.value }))}
            />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />} />
            <Button style={{ marginLeft: 10 }} icon={<ReloadOutlined />} onClick={handleReset} />
          </Form.Item>
        </Form>
        <div style={{ borderTop: '1px solid #f0f0f0' }}>
          <ProTable<any>
            actionRef={actionRef}
            rowKey="name"
            columns={columns}
            search={false}
            options={false}
            pagination={{ defaultPageSize: 10, showSizeChanger: false }}
            scroll={{ y: 280 }}
            params={query}
            rowSelection={{
              type: multiple ? 'checkbox' : 'radio',
              selectedRowKeys,
              onChange: (keys, rows) => {
                setSelectedRowKeys(keys);
                setSelectedRows(rows as any[]);
              },
            }}
            request={async (params) => {
              const q: Record<string, any> = {
                page: params.current,
                pageSize: params.pageSize,
              };
              if (query.table_name) q.table_name = query.table_name;
              if (query.table_comment) q.table_comment = query.table_comment;
              const res = await getAllTable(q);
              if (res?.code !== 1) return { data: [], total: 0, success: false };
              return {
                data: res.data?.data || [],
                total: res.data?.total || 0,
                success: true,
              };
            }}
          />
        </div>
      </div>
    </Modal>
  );
};

export default DataTableModal;
