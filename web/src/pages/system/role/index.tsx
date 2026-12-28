import { PlusOutlined } from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Modal, message } from 'antd';
import { history } from '@umijs/max';
import React, { useRef, useState } from 'react';
import { destroy, getRoleList } from '@/api/system/role';
import { createTableRequest } from '@/utils/table';
import RoleForm from './form';

/**
 * 角色管理列表页
 *
 * @returns 页面元素
 */
const RolePage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const [formOpen, setFormOpen] = useState(false);
  const [formRecord, setFormRecord] = useState<any>(null);

  /**
   * 删除角色
   *
   * @param id 角色 id
   * @returns void
   */
  const handleDelete = (id: string | number) => {
    Modal.confirm({
      title: '确认要删除吗?',
      onOk: async () => {
        const res = await destroy(id);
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
    { title: 'ID', dataIndex: 'id', search: false, width: 80 },
    { title: '角色名称', dataIndex: 'name', search: false },
    { title: '权限标识', dataIndex: 'role_key', search: false },
    { title: '备注', dataIndex: 'note', search: false },
    { title: '关键词', dataIndex: 'key', hideInTable: true },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 220,
      render: (_, record) =>
        record.role_key !== 'super_admin'
          ? [
              <a
                key="auth"
                onClick={() =>
                  history.push({
                    pathname: `/system/auth/${record.id}`,
                    search: `?name=${encodeURIComponent(record.name || '')}`,
                  })
                }
              >
                权限
              </a>,
              <a
                key="edit"
                onClick={() => {
                  setFormRecord(record);
                  setFormOpen(true);
                }}
              >
                修改
              </a>,
              <a key="delete" onClick={() => handleDelete(record.id)}>
                删除
              </a>,
            ]
          : null,
    },
  ];

  return (
    <>
      <ProTable<any>
        headerTitle="角色管理"
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        search={{ labelWidth: 'auto' }}
        pagination={{ defaultPageSize: 15, showSizeChanger: true }}
        request={createTableRequest(getRoleList)}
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
            添加
          </Button>,
        ]}
      />
      <RoleForm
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

export default RolePage;
