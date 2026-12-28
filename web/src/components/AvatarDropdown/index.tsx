import { UserOutlined, LogoutOutlined, SettingOutlined } from '@ant-design/icons';
import { history, useModel } from '@umijs/max';
import { Dropdown, Modal, App } from 'antd';
import React, { useState } from 'react';
import { logout } from '@/api/login';
import { clearToken } from '@/utils/auth';

/**
 * 顶部头像下拉菜单
 *
 * @param props.children 头像区域节点
 * @returns 下拉菜单组件
 */
const AvatarDropdown: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { setInitialState } = useModel('@@initialState');
  const { modal } = App.useApp();
  const [spinning, setSpinning] = useState(false);

  /**
   * 退出登录
   *
   * @returns Promise<void>
   */
  const handleLogout = async () => {
    if (spinning) return;
    setSpinning(true);
    try {
      await logout();
    } catch {
      // 忽略退出接口异常，直接清理本地令牌
    } finally {
      clearToken();
      setInitialState((s) => ({ ...s, currentUser: undefined, menus: undefined }));
      window.location.href = '/login';
      setSpinning(false);
    }
  };

  /**
   * 点击菜单项
   *
   * @param key 菜单 key
   * @returns void
   */
  const onMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') {
      modal.confirm({
        title: '确认退出登录吗?',
        onOk: handleLogout,
      });
      return;
    }
    if (key === 'account') {
      history.push('/account/center');
    }
  };

  return (
    <Dropdown
      placement="bottomRight"
      menu={{
        onClick: onMenuClick,
        items: [
          { key: 'account', icon: <UserOutlined />, label: '个人中心' },
          { key: 'setting', icon: <SettingOutlined />, label: '主题设置', disabled: false },
          { type: 'divider' },
          { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' },
        ],
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>{children}</span>
    </Dropdown>
  );
};

export default AvatarDropdown;
