import { PlusOutlined } from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Modal, Tag, message } from 'antd';
import React, { useRef, useState } from 'react';
import {
  destroyTenant,
  getTenantList,
  resetTenantPassword,
} from '@/api/platform/tenant';
import { createTableRequest } from '@/utils/table';
import TenantForm from './form';

/**
 * 平台端租户管理页
 *
 * @returns 页面元素
 */
const TenantPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const [formOpen, setFormOpen] = useState(false);
  const [formRecord, setFormRecord] = useState<any>(null);

  /**
   * 重置租户管理员密码
   *
   * @param id 租户 id
   * @returns void
   */
  const handleResetPwd = (id: string | number) => {
    Modal.confirm({
      title: '确认重置租户管理员密码吗?',
      onOk: async () => {
        const res = await resetTenantPassword(id);
        if (res.code === 1) {
          message.success(`密码已重置为：${res.data?.password || ''}`);
        } else {
          message.error(res.msg);
        }
      },
    });
  };

  /**
   * 删除租户
   *
   * @param id 租户 id
   * @returns void
   */
  const handleDelete = (id: string | number) => {
    Modal.confirm({
      title: '确认要删除吗?',
      onOk: async () => {
        const res = await destroyTenant(id);
        if (res.code === 1) {
          message.success(res.msg);
          actionRef.current?.reload();
        } else {
          message.error(res.msg);
        }
      },
    });
  };

  const columns: ProColumns<any>[] = [
    { title: 'ID', dataIndex: 'id', search: false, width: 60 },
    { title: '租户编码', dataIndex: 'code', search: false },
    { title: '租户名称', dataIndex: 'name', search: false },
    {
      title: '状态',
      dataIndex: 'status',
      search: false,
      render: (_, record) => (
        <Tag color={record.status == 1 ? 'green' : 'red'}>
          {record.status == 1 ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      title: '到期时间',
      dataIndex: 'expire_time',
      search: false,
      render: (_, record) => record.expire_text || (record.expire_time ? record.expire_time : '永久'),
    },
    { title: '联系人', dataIndex: 'contact_name', search: false },
    { title: '关键词', dataIndex: 'keyword', hideInTable: true },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 240,
      render: (_, record) => [
        <a
          key="edit"
          onClick={() => {
            setFormRecord(record);
            setFormOpen(true);
          }}
        >
          修改
        </a>,
        <a key="reset" onClick={() => handleResetPwd(record.id)}>
          重置密码
        </a>,
        <a key="delete" style={{ color: 'red' }} onClick={() => handleDelete(record.id)}>
          删除
        </a>,
      ],
    },
  ];

  return (
    <>
      <ProTable<any>
        headerTitle="租户管理"
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        search={{ labelWidth: 'auto' }}
        pagination={{ defaultPageSize: 15, showSizeChanger: true }}
        request={async (params) => {
          // 平台端租户列表接口使用 pageSize 分页字段，与 ProTable 默认一致
          const q: Record<string, any> = {
            page: params.current,
            pageSize: params.pageSize,
          };
          if (params.keyword) q.keyword = params.keyword;
          const res = await getTenantList(q);
          if (res?.code !== 1) return { data: [], total: 0, success: false };
          return {
            data: res.data?.data || [],
            total: res.data?.total || 0,
            success: true,
          };
        }}
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setFormRecord({});
              setFormOpen(true);
            }}
          >
            开通租户
          </Button>,
        ]}
      />
      <TenantForm
        open={formOpen}
        record={formRecord}
        onCancel={() => setFormOpen(false)}
        onSuccess={() => {
          setFormOpen(false);
          actionRef.current?.reload();
        }}
      />
    </>
  );
};

export default TenantPage;
