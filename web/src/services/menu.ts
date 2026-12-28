import {
  ApartmentOutlined,
  AppstoreOutlined,
  SettingOutlined,
  UserOutlined,
  TeamOutlined,
  MenuOutlined,
  CodeOutlined,
  DeploymentUnitOutlined,
  FileTextOutlined,
  ProfileOutlined,
  DiffOutlined,
  InsuranceOutlined,
  SnippetsOutlined,
  LinkOutlined,
  PaperClipOutlined,
  TableOutlined,
  ProjectOutlined,
  UploadOutlined,
  LayoutOutlined,
  FolderOpenOutlined,
  QuestionCircleOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import React from 'react';

// 图标名称（kebab-case）到 Ant Design 图标的映射
const iconMap: Record<string, React.ReactNode> = {
  'setting-outlined': React.createElement(SettingOutlined),
  'menu-outlined': React.createElement(MenuOutlined),
  'apartment-outlined': React.createElement(ApartmentOutlined),
  'team-outlined': React.createElement(TeamOutlined),
  'user-outlined': React.createElement(UserOutlined),
  'deployment-unit-outlined': React.createElement(DeploymentUnitOutlined),
  'file-text-outlined': React.createElement(FileTextOutlined),
  'profile-outlined': React.createElement(ProfileOutlined),
  'diff-outlined': React.createElement(DiffOutlined),
  'insurance-outlined': React.createElement(InsuranceOutlined),
  'code-outlined': React.createElement(CodeOutlined),
  'link-outlined': React.createElement(LinkOutlined),
  'paper-clip-outlined': React.createElement(PaperClipOutlined),
  'snippets-outlined': React.createElement(SnippetsOutlined),
  'table-outlined': React.createElement(TableOutlined),
  'project-outlined': React.createElement(ProjectOutlined),
  'upload-outlined': React.createElement(UploadOutlined),
  'layout-outlined': React.createElement(LayoutOutlined),
  'appstore-outlined': React.createElement(AppstoreOutlined),
  'folder-open-outlined': React.createElement(FolderOpenOutlined),
  'question-circle-outlined': React.createElement(QuestionCircleOutlined),
  'home-outlined': React.createElement(HomeOutlined),
};

/**
 * 根据后端图标名称渲染图标
 *
 * @param icon 图标名（kebab-case）
 * @returns 图标元素，未匹配时返回默认图标
 */
export function renderMenuIcon(icon?: string): React.ReactNode {
  const key = (icon || '').toLowerCase();
  // 内置图标映射优先，其次尝试动态解析 Ant Design 图标
  if (iconMap[key]) return iconMap[key];
  for (const [name, node] of Object.entries(iconMap)) {
    if (name === key) return node;
  }
  return React.createElement(AppstoreOutlined);
}

/**
 * 拼接父子菜单路径
 *
 * @param parentPath 父级路径
 * @param path 当前菜单 path
 * @returns 完整路径
 */
export function resolveMenuPath(parentPath: string, path: string): string {
  if (/^https?:\/\//.test(path) || path.startsWith('/')) {
    return path;
  }
  const base = parentPath.replace(/\/+$/, '');
  return `${base}/${path}`.replace(/\/+/g, '/');
}

/**
 * 将后端菜单树转换为 ProLayout 可用的 MenuDataItem 树
 *
 * @param menus 后端菜单树
 * @param parentPath 父级路径
 * @returns ProLayout 菜单数据
 */
export function toProMenuData(menus: API.RouterMenu[], parentPath = ''): any[] {
  const result: any[] = [];
  for (const item of menus || []) {
    // 权限节点不进入菜单
    if (Number(item.type) === 2) continue;
    const rawPath = item.path || '';
    const isExternal = /^https?:\/\//.test(rawPath);
    const fullPath = isExternal ? rawPath : resolveMenuPath(parentPath, rawPath);
    const children = item.children ? toProMenuData(item.children, fullPath) : undefined;
    // 目录节点且没有可见子菜单时不展示
    if (Number(item.type) === 0 && (!children || children.length === 0)) continue;

    result.push({
      key: fullPath,
      path: fullPath,
      name: item.title,
      icon: renderMenuIcon(item.icon),
      hideInMenu: Number(item.hidden) === 1,
      hideChildrenInMenu: Number(item.hide_children) === 1,
      target: isExternal ? '_blank' : undefined,
      locale: false,
      children: children && children.length > 0 ? children : undefined,
    });
  }
  return result;
}

/**
 * 生成默认首页菜单项
 *
 * @returns 首页菜单数组
 */
export function getHomeMenuData(): any[] {
  return [
    {
      key: '/home',
      path: '/home',
      name: '首页',
      icon: React.createElement(HomeOutlined),
      locale: false,
    },
  ];
}
