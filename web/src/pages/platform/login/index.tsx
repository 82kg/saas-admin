import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { App, Button, Card, Form, Input } from 'antd';
import { history } from '@umijs/max';
import React, { useState } from 'react';
import platformRequest from '@/utils/platformRequest';
import { setPlatformAccessToken, setPlatformRefreshToken } from '@/utils/platformAuth';

/**
 * 平台管理端登录页
 *
 * @returns 登录页面
 */
const PlatformLoginPage: React.FC = () => {
  const [form] = Form.useForm<{ username: string; password: string }>();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);

  /**
   * 提交平台登录
   *
   * @param values 表单值
   * @returns Promise<void>
   */
  const handleFinish = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const res = await platformRequest.post('platform/login', values) as unknown as ResponseBody;
      if (res?.code === 1 && res.data) {
        setPlatformAccessToken(res.data.access_token);
        setPlatformRefreshToken(res.data.refresh_token);
        history.replace('/platform/tenant');
      } else {
        message.error(res?.msg || '登录失败');
      }
    } catch {
      // 错误提示已由平台请求拦截器处理
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f0f2f5',
      }}
    >
      <Card style={{ width: 400 }} variant="borderless">
        <div style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>平台管理后台</div>
        <p style={{ fontSize: 14, color: '#999', marginBottom: 24 }}>请输入平台账号密码登录</p>
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item name="username" rules={[{ required: true, message: '请输入平台用户名' }]}>
            <Input size="large" allowClear prefix={<UserOutlined />} placeholder="请输入平台用户名" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password size="large" prefix={<LockOutlined />} placeholder="请输入密码" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" size="large" htmlType="submit" loading={loading} block>
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default PlatformLoginPage;
