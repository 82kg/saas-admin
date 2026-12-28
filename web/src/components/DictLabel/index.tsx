import React from 'react';
import { Badge, Tag } from 'antd';

interface DictLabelProps {
  /** 后端返回的字典渲染对象（含 name、widget_type、color） */
  dict?: API.DictWidget | null;
  /** 空值文本 */
  emptyText?: string;
}

/**
 * 字典标签渲染组件：根据 widget_type 渲染为标签 / 徽标 / 文本
 *
 * @param props 组件属性
 * @returns 渲染后的字典元素
 */
const DictLabel: React.FC<DictLabelProps> = ({ dict, emptyText = '-' }) => {
  if (!dict || !dict.name) {
    return <span>{emptyText}</span>;
  }
  if (dict.widget_type === 'tag') {
    return <Tag color={dict.color || undefined}>{dict.name}</Tag>;
  }
  if (dict.widget_type === 'badge') {
    return <Badge color={dict.color || undefined} text={dict.name} />;
  }
  return <span style={{ color: dict.color || undefined }}>{dict.name}</span>;
};

export default DictLabel;
