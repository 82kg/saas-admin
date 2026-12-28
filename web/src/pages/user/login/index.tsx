import { BankOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Checkbox, Form, Input, App } from 'antd';
import { history, useModel } from '@umijs/max';
import React, { useEffect, useState } from 'react';
import { login, getTenantInfo } from '@/api/login';
import { setAccessToken, setRefreshToken } from '@/utils/auth';
import storage from '@/utils/storage';
import defaultSettings from '../../../../config/defaultSettings';

interface LoginFormValues {
  tenant_code: string;
  username: string;
  password: string;
  remember?: boolean;
}

/**
 * 租户端登录页
 *
 * @returns 登录页面
 */
const LoginPage: React.FC = () => {
  const [form] = Form.useForm<LoginFormValues>();
  const { message } = App.useApp();
  const { setInitialState } = useModel('@@initialState');
  const [loading, setLoading] = useState(false);
  const [tenant, setTenant] = useState<{ name: string; logo: string }>({ name: '', logo: '' });

  // 读取记住的账号信息
  useEffect(() => {
    const account = storage.get('account');
    if (account?.remember) {
      form.setFieldsValue({
        tenant_code: account.tenant_code || '',
        username: account.username || '',
        remember: true,
      });
      if (account.tenant_code) {
        loadTenantInfo(account.tenant_code);
      }
    }
  }, []);

  /**
   * 根据企业编码加载租户名称与 Logo
   *
   * @param code 企业编码
   * @returns void
   */
  const loadTenantInfo = (code: string) => {
    if (!code?.trim()) {
      setTenant({ name: '', logo: '' });
      return;
    }
    getTenantInfo(code.trim())
      .then((res) => {
        if (res.code === 1 && res.data) {
          setTenant({ name: res.data.name || '', logo: res.data.logo || '' });
        }
      })
      .catch(() => setTenant({ name: '', logo: '' }));
  };

  /**
   * 提交登录
   *
   * @param values 表单值
   * @returns Promise<void>
   */
  const handleFinish = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      const res = await login({
        tenant_code: values.tenant_code.trim(),
        username: values.username.trim(),
        password: values.password,
      });
      if (res.code === 1 && res.data) {
        setAccessToken(res.data.access_token);
        setRefreshToken(res.data.refresh_token);
        // 记住账号
        storage.set('account', {
          remember: !!values.remember,
          tenant_code: values.remember ? values.tenant_code : '',
          username: values.remember ? values.username : '',
        });
        // 整页跳转，让动态菜单与初始用户信息按登录态完整初始化
        const redirect = new URLSearchParams(window.location.search).get('redirect');
        const safeRedirect = redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/home';
        window.location.href = safeRedirect;
      } else {
        message.error(res.msg || '登录失败');
      }
    } catch {
      // 错误提示已由请求拦截器处理
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden' }}>
      <div
        style={{
          width: '50%',
          background: '#e9efff',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', alignItems: 'center' }}>
          <img src={tenant.logo || '/logo.svg'} alt="logo" style={{ width: 35, height: 35 }} />
          <span style={{ marginLeft: 12, fontSize: 16, fontWeight: 500 }}>
            {tenant.name || defaultSettings.title}
          </span>
        </div>
        <img src="/login-box2.svg" alt="login" style={{ width: '60%' }} />
      </div>
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#fff',
        }}
      >
        <div style={{ width: 400, padding: 24 }}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>欢迎登录系统</div>
          <p style={{ fontSize: 14, color: '#99a1b7', marginBottom: 24 }}>
            请输入您的账号密码进行登录
          </p>
          <Form<LoginFormValues>
            form={form}
            layout="vertical"
            onFinish={handleFinish}
            initialValues={{ remember: false }}
          >
            <Form.Item
              name="tenant_code"
              rules={[{ required: true, message: '请输入企业编码' }]}
            >
              <Input
                size="large"
                allowClear
                prefix={<BankOutlined />}
                placeholder="请输入企业编码"
                onBlur={(e) => loadTenantInfo(e.target.value)}
              />
            </Form.Item>
            <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
              <Input size="large" allowClear prefix={<UserOutlined />} placeholder="请输入用户名" />
            </Form.Item>
            <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
              <Input.Password size="large" prefix={<LockOutlined />} placeholder="请输入密码" />
            </Form.Item>
            <Form.Item name="remember" valuePropName="checked">
              <Checkbox>记住账号</Checkbox>
            </Form.Item>
            <Form.Item>
              <Button type="primary" size="large" htmlType="submit" loading={loading} block>
                登录
              </Button>
            </Form.Item>
          </Form>
          <p style={{ color: '#999', fontSize: 12, marginTop: 16, textAlign: 'center' }}>
            Copyright © SaasAdmin
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
