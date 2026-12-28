import { PlusOutlined, EditOutlined, SyncOutlined } from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Col, Row, Switch, Tag, Tree, message, Modal } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { changeStatus, getUserList, resetPassword } from '@/api/system/user';
import { getRoleAll } from '@/api/system/role';
import { getDeptList } from '@/api/system/department';
import { useAuth } from '@/hooks/useAuth';
import { createTableRequest } from '@/utils/table';
import UserForm from './form';
import ResetPwd from './ResetPwd';

/**
 * 用户管理列表页
 *
 * @returns 页面元素
 */
const UserPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const { hasAuth } = useAuth();
  const [selectedDeptId, setSelectedDeptId] = useState<any>(undefined);
  const [deptTree, setDeptTree] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [formRecord, setFormRecord] = useState<any>(null);
  const [resetPwd, setResetPwd] = useState<{ open: boolean; password?: string }>({
    open: false,
  });

  // 加载角色与部门数据
  useEffect(() => {
    getRoleAll()
      .then((res) => {
        if (res?.code === 1) setRoles(res.data || []);
      })
      .catch(() => {});
    getDeptList()
      .then((res) => {
        if (res?.code === 1) {
          const mapTree = (nodes: any[]): any[] =>
            (nodes || []).map(node => ({
              ...node,
              key: node.id,
              title: node.name,
              children: node.children ? mapTree(node.children) : undefined,
            }));
          setDeptTree(mapTree(res.data || []));
        }
      })
      .catch(() => {});
  }, []);

  /**
   * 修改用户状态
   *
   * @param checked 是否启用
   * @param record 用户记录
   * @returns void
   */
  const handleChangeStatus = (checked: boolean, record: any) => {
    record.status = checked ? 1 : 2;
    changeStatus(record.id)
      .then((res) => {
        if (res.code === 1) {
          message.success(res.msg);
          actionRef.current?.reload();
        } else {
          message.error(res.msg);
          actionRef.current?.reload();
        }
      })
      .catch(() => actionRef.current?.reload());
  };

  /**
   * 重置密码
   *
   * @param id 用户 id
   * @returns void
   */
  const handleResetPassword = (id: string | number) => {
    Modal.confirm({
      title: '确定要重置密码吗?',
      onOk: async () => {
        const hide = message.loading('密码重置中...', 0);
        try {
          const res = await resetPassword(id);
          if (res.code === 1) {
            setResetPwd({ open: true, password: res.data?.password });
          } else {
            message.error(res.msg);
          }
        } finally {
          hide();
        }
      },
    });
  };

  const columns: ProColumns<any>[] = [
    {
      title: '用户名',
      dataIndex: 'username',
      search: false,
      render: (_, record) => <a onClick={() => { setFormRecord(record); setFormOpen(true); }}>{record.username}</a>,
    },
    { title: '姓名', dataIndex: 'realname', search: false },
    { title: '部门', dataIndex: 'department_name', search: false },
    {
      title: '角色',
      dataIndex: 'roles',
      search: false,
      render: (_, record) => (
        <>
          {(record.roles || []).map((item: any, index: number) => (
            <Tag key={index} color="blue">
              {item.name}
            </Tag>
          ))}
        </>
      ),
    },
    { title: '手机号码', dataIndex: 'phone', width: 120, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      search: false,
      render: (_, record) => (
        <Switch
          disabled={record.is_admin == 1}
          checked={record.status == 1}
          checkedChildren="激活"
          unCheckedChildren="禁用"
          onChange={(checked) => handleChangeStatus(checked, record)}
        />
      ),
    },
    { title: '添加时间', dataIndex: 'create_time', search: false },
    { title: '用户名称', dataIndex: 'key', hideInTable: true, fieldProps: { placeholder: '请输入姓名、拼音搜索' } },
    {
      title: '角色',
      dataIndex: 'roles',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        allowClear: true,
        placeholder: '请选择角色',
        options: roles.map((item: any) => ({ label: item.name, value: item.id })),
      },
    },
    {
      title: '用户状态',
      dataIndex: 'status',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        placeholder: '请选择状态',
        options: [
          { value: 0, label: '禁用' },
          { value: 1, label: '激活' },
        ],
      },
    },
    { title: '添加时间', dataIndex: 'create_time', hideInTable: true, valueType: 'dateRange' },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 220,
      render: (_, record) =>
        record.is_admin == 1
          ? null
          : [
              hasAuth('system:user:update') && (
                <a
                  key="edit"
                  onClick={() => {
                    setFormRecord(record);
                    setFormOpen(true);
                  }}
                >
                  <EditOutlined /> 修改
                </a>
              ),
              hasAuth('system:user:resetPassword') && (
                <a key="reset" onClick={() => handleResetPassword(record.id)}>
                  <SyncOutlined /> 重置密码
                </a>
              ),
            ],
    },
  ];

  return (
    <Row gutter={8}>
      <Col span={4}>
        <div style={{ background: '#fff', padding: 12, borderRadius: 8, minHeight: '100%' }}>
          <Tree
            treeData={deptTree}
            blockNode
            selectedKeys={selectedDeptId ? [selectedDeptId] : []}
            onSelect={(keys) => {
              setSelectedDeptId(keys[0]);
              actionRef.current?.reload();
            }}
          />
        </div>
      </Col>
      <Col span={20}>
        <ProTable<any>
          headerTitle="用户管理"
          rowKey="id"
          actionRef={actionRef}
          columns={columns}
          search={{ labelWidth: 'auto' }}
          pagination={{ defaultPageSize: 15, showSizeChanger: true }}
          request={createTableRequest(getUserList, {
            transformParams: (params) => {
              // 部门树选中作为额外查询条件
              if (selectedDeptId) params.dept_id = selectedDeptId;
              return params;
            },
          })}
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
      </Col>
      <UserForm
        open={formOpen}
        record={formRecord}
        role={roles}
        department={deptTree}
        onCancel={() => setFormOpen(false)}
        onSuccess={() => {
          setFormOpen(false);
          actionRef.current?.reload();
        }}
      />
      <ResetPwd
        open={resetPwd.open}
        password={resetPwd.password}
        onClose={() => setResetPwd({ open: false })}
      />
    </Row>
  );
};

export default UserPage;
