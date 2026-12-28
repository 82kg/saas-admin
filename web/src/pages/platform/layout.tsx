import { ApartmentOutlined, SnippetsOutlined, LogoutOutlined } from '@ant-design/icons';
import { Button, Layout, Menu } from 'antd';
import { history, useLocation, Outlet } from '@umijs/max';
import React, { useEffect } from 'react';
import platformRequest from '@/utils/platformRequest';
import {
  getPlatformRefreshToken,
  clearPlatformToken,
  getPlatformAccessToken,
} from '@/utils/platformAuth';

const { Sider, Header, Content } = Layout;

const menuItems = [
  { key: '/platform/tenant', icon: <ApartmentOutlined />, label: '租户管理' },
  { key: '/platform/generator', icon: <SnippetsOutlined />, label: '代码生成器' },
];

const titleMap: Record<string, string> = {
  '/platform/tenant': '租户管理',
  '/platform/generator': '代码生成器',
};

/**
 * 平台管理端整体布局（独立于租户端 ProLayout）
 *
 * @returns 平台端布局
 */
const PlatformLayout: React.FC = () => {
  const location = useLocation();

  // 未登录时跳转平台登录页
  useEffect(() => {
    if (!getPlatformAccessToken()) {
      history.replace('/platform/login');
    }
  }, [location.pathname]);

  // 生成器编辑页 /platform/generator/:id 也高亮生成器菜单
  const selectedKey = location.pathname.startsWith('/platform/generator')
    ? '/platform/generator'
    : location.pathname;

  /**
   * 计算页面标题
   *
   * @returns 页面标题
   */
  const getTitle = (): string => {
    if (
      location.pathname.startsWith('/platform/generator') &&
      location.pathname !== '/platform/generator'
    ) {
      return '生成配置';
    }
    return titleMap[selectedKey] || '';
  };

  /**
   * 退出平台登录
   *
   * @returns Promise<void>
   */
  const handleLogout = async () => {
    try {
      await platformRequest.post('platform/logout', {
        refreshToken: getPlatformRefreshToken(),
      });
    } catch {
      // 忽略退出接口异常，直接清理本地令牌
    } finally {
      clearPlatformToken();
      history.replace('/platform/login');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={200}>
        <div
          style={{
            height: 48,
            lineHeight: '48px',
            textAlign: 'center',
            color: '#fff',
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          平台管理后台
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => history.push(key)}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            background: '#fff',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 500 }}>{getTitle()}</div>
          <Button type="link" icon={<LogoutOutlined />} onClick={handleLogout}>
            退出登录
          </Button>
        </Header>
        <Content style={{ padding: 16, background: '#f5f5f5' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default PlatformLayout;
