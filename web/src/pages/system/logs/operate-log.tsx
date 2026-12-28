import { DeleteOutlined } from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Modal, Popover, Tag, message } from 'antd';
import React, { useRef, useState } from 'react';
import { clear, destroy, getOperateLogList } from '@/api/system/operate_log';
import { getActiveUsers } from '@/api/system/user';
import { useAuth } from '@/hooks/useAuth';
import { createTableRequest } from '@/utils/table';
import STableSelect from '@/components/STableSelect';

/**
 * 操作日志页
 *
 * @returns 页面元素
 */
const OperateLogPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const { hasAuth } = useAuth();
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);

  /**
   * 清空操作日志
   *
   * @returns void
   */
  const handleClear = () => {
    Modal.confirm({
      title: '确定清空全部日志吗?',
      onOk: async () => {
        const res = await clear();
        if (res.code === 1) {
          message.success(res.msg);
          actionRef.current?.reload();
        } else {
          message.error(res.msg);
        }
      },
    });
  };

  /**
   * 删除日志
   *
   * @param id 日志 id（批量时为逗号分隔）
   * @returns Promise<void>
   */
  const handleDelete = async (id?: string) => {
    const targetId = id ?? selectedRowKeys.join(',');
    if (!targetId) {
      message.error('请选择要删除的数据');
      return;
    }
    const res = await destroy(targetId);
    if (res.code === 1) {
      message.success(res.msg);
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } else {
      message.error(res.msg);
    }
  };

  /**
   * 确认批量删除
   *
   * @returns void
   */
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.error('请选择要删除的数据');
      return;
    }
    Modal.confirm({
      title: '提示',
      content: `你确定要删除这 ${selectedRowKeys.length} 项吗?`,
      onOk: () => handleDelete(),
    });
  };

  const columns: ProColumns<any>[] = [
    { title: 'ID', dataIndex: 'id', width: 70, search: false },
    {
      title: '操作人',
      dataIndex: 'user_id',
      hideInTable: true,
      formItemRender: () => (
        <STableSelect
          api={getActiveUsers}
          labelField="realname"
          valueField="id"
          placeholder="请选择操作人"
          width={400}
          columns={[
            { title: '名称', dataIndex: 'realname' },
            { title: '部门', dataIndex: 'department_name' },
          ]}
        />
      ),
    },
    {
      title: '请求方式',
      dataIndex: 'method',
      hideInTable: true,
      valueEnum: {
        GET: { text: 'GET' },
        POST: { text: 'POST' },
        PUT: { text: 'PUT' },
        DELETE: { text: 'DELETE' },
      },
    },
    { title: 'IP地址', dataIndex: 'ip', hideInTable: true },
    { title: '操作时间', dataIndex: 'create_time', hideInTable: true, valueType: 'dateRange' },
    { title: '操作人', dataIndex: 'realname', search: false },
    { title: '操作模块', dataIndex: 'module', search: false },
    { title: '操作权限', dataIndex: 'operate', search: false },
    { title: '权限节点', dataIndex: 'route', search: false },
    { title: '请求方式', dataIndex: 'method', width: 80, search: false },
    { title: 'IP地址', dataIndex: 'ip', search: false },
    {
      title: '请求参数',
      dataIndex: 'params',
      search: false,
      render: (_, record) =>
        record.params ? (
          <Popover
            placement="top"
            content={
              <pre style={{ maxWidth: 500, maxHeight: 300, overflow: 'auto', background: '#f0f0f0', padding: 8, borderRadius: 5 }}>
                {record.params}
              </pre>
            }
          >
            <Tag color="blue">查看</Tag>
          </Popover>
        ) : null,
    },
    { title: '操作时间', dataIndex: 'create_time', search: false },
  ];

  return (
    <ProTable<any>
      headerTitle="操作日志"
      rowKey="id"
      actionRef={actionRef}
      columns={columns}
      search={{ labelWidth: 'auto' }}
      options={{ search: true, setting: true, reload: true, density: true }}
      rowSelection={{
        selectedRowKeys,
        onChange: (keys) => setSelectedRowKeys(keys),
      }}
      pagination={{ defaultPageSize: 15, showSizeChanger: true }}
      request={createTableRequest(getOperateLogList)}
      toolBarRender={() => [
        hasAuth('system:operateLog:clear') && (
          <Button key="clear" type="primary" danger icon={<DeleteOutlined />} onClick={handleClear}>
            清空
          </Button>
        ),
        selectedRowKeys.length > 0 && (
          <Button key="batch" type="primary" danger icon={<DeleteOutlined />} onClick={handleBatchDelete}>
            批量删除
          </Button>
        ),
      ]}
    />
  );
};

export default OperateLogPage;
