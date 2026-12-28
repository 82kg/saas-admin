import * as AntIcons from '@ant-design/icons';
import React from 'react';

/**
 * 将 kebab-case 图标名称转换为 Ant Design 图标组件名
 *
 * 例如：'team-outlined' -> 'TeamOutlined'
 *
 * @param icon 图标名称（kebab-case）
 * @returns PascalCase 格式的图标组件名
 */
export function toPascalIconName(icon: string): string {
  return icon
    .split('-')
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

interface SIconProps {
  /** 图标名称（kebab-case，如 'team-outlined'） */
  type: string;
  /** 图标大小 */
  size?: number | string;
  /** 图标颜色 */
  color?: string;
  /** 是否旋转 */
  spin?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: React.MouseEventHandler<HTMLSpanElement>;
}

/**
 * 通用图标组件：根据后端配置的图标名称动态渲染 Ant Design 图标
 *
 * @param props 图标属性
 * @returns 图标元素
 */
const SIcon: React.FC<SIconProps> = ({ type, size, color, spin, className, style, onClick }) => {
  // 兼容直接传入 'TeamOutlined' 或 'team-outlined'
  const iconName = type ? toPascalIconName(type) : '';
  const IconComp =
    (AntIcons as Record<string, any>)[iconName] || (AntIcons as Record<string, any>)[type];
  const Component = IconComp || AntIcons.AppstoreOutlined;
  const mergedStyle: React.CSSProperties = {
    ...(size ? { fontSize: typeof size === 'number' ? `${size}px` : size } : {}),
    ...(color ? { color } : {}),
    ...style,
  };
  return <Component spin={spin} className={className} style={mergedStyle} onClick={onClick} />;
};

export default SIcon;
