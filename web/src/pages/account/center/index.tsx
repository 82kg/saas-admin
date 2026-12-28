import { Button, Card, Form, Input, List, Menu, message, Modal, Tag } from 'antd';
import { useModel } from '@umijs/max';
import React, { useEffect, useState } from 'react';
import { changePassword, updateInfo } from '@/api/system/user';
import { logout } from '@/api/login';
import { clearToken } from '@/utils/auth';
import SUpload from '@/components/SUpload';
import { history } from '@umijs/max';

type TabKey = 'basic' | 'info' | 'editPwd';

const tabs: Array<{ key: TabKey; name: string }> = [
  { key: 'basic', name: '基础设置' },
  { key: 'info', name: '个人信息' },
  { key: 'editPwd', name: '修改密码' },
];

/**
 * 基础设置面板
 *
 * @param props 保存成功回调
 * @returns 表单元素
 */
const BasicPanel: React.FC<{ onSaved: () => void }> = ({ onSaved }) => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const userInfo: API.CurrentUser = (initialState?.currentUser || {}) as API.CurrentUser;

  useEffect(() => {
    form.setFieldsValue({
      realname: userInfo.realname || '',
      phone: userInfo.phone || '',
      email: userInfo.email || '',
      avatar: userInfo.avatar || '',
    });
  }, [userInfo]);

  /**
   * 提交个人基础设置
   *
   * @param values 表单值
   * @returns Promise<void>
   */
  const handleFinish = async (values: Record<string, any>) => {
    setLoading(true);
    try {
      const res = await updateInfo(values);
      if (res.code === 1) {
        message.success(res.msg);
        setInitialState((s) => ({
          ...s,
          currentUser: { ...(s?.currentUser as API.CurrentUser), ...values } as API.CurrentUser,
        }));
        onSaved();
      } else {
        message.error(res.msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
      <Form form={form} layout="vertical" style={{ width: 420 }} onFinish={handleFinish}>
        <Form.Item label="用户姓名" name="realname" rules={[{ required: true, message: '请输入用户姓名' }]}>
          <Input placeholder="请输入用户姓名" />
        </Form.Item>
        <Form.Item label="手机号码" name="phone">
          <Input placeholder="请输入手机号码" />
        </Form.Item>
        <Form.Item label="用户邮箱" name="email">
          <Input placeholder="请输入用户邮箱" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            保存
          </Button>
        </Form.Item>
      </Form>
      <Form form={form} component={false}>
        <Form.Item label="头像" name="avatar">
          <SUpload showType="avatar" />
        </Form.Item>
      </Form>
    </div>
  );
};

/**
 * 个人信息展示面板
 *
 * @returns 列表元素
 */
const InfoPanel: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const userInfo: API.CurrentUser = (initialState?.currentUser || {}) as API.CurrentUser;
  const data = [
    { title: '账号', description: '账号名称', value: userInfo.username },
    { title: '角色', description: '所属角色', value: userInfo.role_name || [] },
    { title: '部门', description: '所属部门', value: userInfo.department_name || userInfo.department?.name },
  ];
  return (
    <List
      itemLayout="horizontal"
      dataSource={data}
      renderItem={(item) => (
        <List.Item>
          <List.Item.Meta
            title={<span>{item.title}</span>}
            description={
              <span style={{ color: '#828282' }}>
                <span>{item.description}</span>
                <span> : </span>
                {item.title === '角色' && Array.isArray(item.value) ? (
                  (item.value as string[]).map((role, index) => <Tag key={index}>{role}</Tag>)
                ) : (
                  <span>{item.value as any}</span>
                )}
              </span>
            }
          />
        </List.Item>
      )}
    />
  );
};

/**
 * 修改密码面板
 *
 * @returns 表单元素
 */
const EditPwdPanel: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  /**
   * 提交修改密码
   *
   * @param values 表单值
   * @returns Promise<void>
   */
  const handleFinish = async (values: Record<string, any>) => {
    if (values.password !== values.password_confirm) {
      message.error('两次输入密码不一致');
      return;
    }
    setLoading(true);
    try {
      const res = await changePassword({
        password_old: values.password_old,
        password: values.password,
        password_confirm: values.password_confirm,
      });
      if (res.code === 1) {
        try {
          await logout();
        } catch {
          // 忽略退出接口异常
        }
        clearToken();
        Modal.success({
          title: res.msg,
          content: '密码修改成功，您即将重新登录',
          onOk: () => history.replace('/login'),
        });
      } else {
        message.error(res.msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form form={form} layout="vertical" style={{ maxWidth: 500 }} onFinish={handleFinish}>
      <Form.Item label="原密码" name="password_old" rules={[{ required: true, message: '请输入原密码' }]}>
        <Input.Password placeholder="请输入原密码" />
      </Form.Item>
      <Form.Item label="新密码" name="password" rules={[{ required: true, message: '请输入新密码' }]}>
        <Input.Password placeholder="请输入新密码" />
      </Form.Item>
      <Form.Item
        label="确认密码"
        name="password_confirm"
        rules={[{ required: true, message: '请输入确认密码' }]}
      >
        <Input.Password placeholder="请输入确认密码" />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading}>
          保存
        </Button>
      </Form.Item>
    </Form>
  );
};

/**
 * 个人中心页
 *
 * @returns 页面元素
 */
const AccountCenterPage: React.FC = () => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const [selectedKey, setSelectedKey] = useState<TabKey>('basic');
  const title = tabs.find(item => item.key === selectedKey)?.name || '';
  const userInfo: API.CurrentUser = (initialState?.currentUser || {}) as API.CurrentUser;

  return (
    <div style={{ padding: 16 }}>
      <Card style={{ minHeight: 'calc(100vh - 160px)' }}>
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          <Menu
            mode="inline"
            style={{ width: 220, border: 'none' }}
            selectedKeys={[selectedKey]}
            items={tabs.map(item => ({ key: item.key, label: item.name }))}
            onClick={({ key }) => setSelectedKey(key as TabKey)}
          />
          <div style={{ flex: 1, minWidth: 320 }}>
            <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 16 }}>
              {title}
              {userInfo.tenant_name && (
                <Tag color="blue" style={{ marginLeft: 10 }}>
                  {userInfo.tenant_name}
                </Tag>
              )}
            </div>
            {selectedKey === 'basic' && <BasicPanel onSaved={() => {}} />}
            {selectedKey === 'info' && <InfoPanel />}
            {selectedKey === 'editPwd' && <EditPwdPanel />}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AccountCenterPage;
