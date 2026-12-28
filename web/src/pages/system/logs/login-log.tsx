import {
  AppleFilled,
  DeleteOutlined,
  DownloadOutlined,
  WindowsFilled,
} from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Modal, Select, message } from 'antd';
import React, { useRef, useState } from 'react';
import { clear, destroy, exportData, getLoginLogList } from '@/api/system/login_log';
import { useAuth } from '@/hooks/useAuth';
import { createTableRequest, normalizeQueryParams } from '@/utils/table';
import { download } from '@/utils';

/**
 * 登录日志页
 *
 * @returns 页面元素
 */
const LoginLogPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const { hasAuth } = useAuth();
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
  const [searchColumn, setSearchColumn] = useState('account');
  const [keyword, setKeyword] = useState('');

  /**
   * 清空登录日志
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
   * 删除单条或批量日志
   *
   * @param id 日志 id（批量时逗号分隔）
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

  /**
   * 导出登录日志
   *
   * @returns Promise<void>
   */
  const handleExport = async () => {
    const hide = message.loading('导出中...', 0);
    try {
      const response = await exportData();
      download(response);
    } finally {
      hide();
    }
  };

  const columns: ProColumns<any>[] = [
    { title: 'ID', dataIndex: 'id', width: 70, search: false },
    { title: '登录账号', dataIndex: 'account', hideInTable: true },
    { title: '用户姓名', dataIndex: 'realname', hideInTable: true },
    { title: '登录账号', dataIndex: 'account', search: false },
    { title: '用户姓名', dataIndex: 'realname', search: false },
    { title: '登录IP', dataIndex: 'login_ip', search: false },
    {
      title: '操作系统',
      dataIndex: 'os',
      search: false,
      render: (_, record) => (
        <span>
          {record.os === 'Mac' ? (
            <AppleFilled style={{ color: '#aaa', fontSize: 18, marginRight: 4 }} />
          ) : (
            <WindowsFilled style={{ color: '#40a9ff', fontSize: 18, marginRight: 4 }} />
          )}
          {record.os}
        </span>
      ),
    },
    { title: '浏览器', dataIndex: 'browser', search: false },
    { title: '登录时间', dataIndex: 'login_time', search: false },
  ];

  return (
    <ProTable<any>
      headerTitle="登录日志"
      rowKey="id"
      actionRef={actionRef}
      columns={columns}
      search={false}
      options={{ search: false, setting: true, reload: true, density: true }}
      rowSelection={{
        selectedRowKeys,
        onChange: (keys) => setSelectedRowKeys(keys),
      }}
      pagination={{ defaultPageSize: 15, showSizeChanger: true }}
      params={{
        [searchColumn]: keyword || undefined,
      }}
      request={createTableRequest(getLoginLogList, {
        transformParams: (params) => {
          // 由页面顶部自定义搜索条控制当前搜索字段
          return normalizeQueryParams(params);
        },
      })}
      toolBarRender={() => [
        hasAuth('system:loginLog:clear') && (
          <Button key="clear" type="primary" danger icon={<DeleteOutlined />} onClick={handleClear}>
            清空
          </Button>
        ),
        selectedRowKeys.length > 0 && (
          <Button key="batch" type="primary" danger icon={<DeleteOutlined />} onClick={handleBatchDelete}>
            批量删除
          </Button>
        ),
        <Button key="export" icon={<DownloadOutlined />} onClick={handleExport}>
          导出
        </Button>,
        <Select
          key="field"
          value={searchColumn}
          style={{ width: 120 }}
          options={[
            { label: '登录账号', value: 'account' },
            { label: '用户姓名', value: 'realname' },
          ]}
          onChange={(value) => setSearchColumn(value)}
        />,
        <input
          key="keyword"
          value={keyword}
          placeholder="请输入关键词搜索"
          style={{ width: 200, height: 32, padding: '4px 11px', border: '1px solid #d9d9d9', borderRadius: 6 }}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') actionRef.current?.reload();
          }}
        />,
      ]}
    />
  );
};

export default LoginLogPage;
