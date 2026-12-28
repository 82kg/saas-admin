import { FolderOpenOutlined, FileOutlined } from '@ant-design/icons';
import { Empty, Spin } from 'antd';
import React, { useMemo } from 'react';

export interface PathItem {
  /** 文件名 */
  name: string;
  /** 完整生成路径（相对项目根目录） */
  path: string;
  /** 归属分组，如「PHP 后端」 */
  group: string;
  /** 文件用途说明 */
  description: string;
}

interface PathPreviewProps {
  /** 目录项列表 */
  list: PathItem[];
  /** 加载状态 */
  loading?: boolean;
}

/**
 * 生成目录预览面板
 *
 * @param props 组件属性
 * @returns 面板元素
 */
const PathPreview: React.FC<PathPreviewProps> = ({ list, loading = false }) => {
  // 按分组聚合目录项，保持后端返回的原始顺序
  const groupedList = useMemo(() => {
    const result: Array<{ name: string; items: PathItem[] }> = [];
    (list || []).forEach(item => {
      const group = result.find(g => g.name === item.group);
      if (group) group.items.push(item);
      else result.push({ name: item.group, items: [item] });
    });
    return result;
  }, [list]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          paddingBottom: 12,
          marginBottom: 12,
          borderBottom: '1px solid #f0f0f0',
          fontSize: 14,
          fontWeight: 500,
          color: '#262626',
        }}
      >
        生成目录预览
      </div>
      <Spin spinning={loading} wrapperClassName="path-preview-spin">
        <div style={{ maxHeight: 420, overflowY: 'auto' }}>
          {!list?.length ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请完善生成配置" />
          ) : (
            groupedList.map(group => (
              <div key={group.name} style={{ marginBottom: 16 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13,
                    color: '#595959',
                    marginBottom: 4,
                  }}
                >
                  <FolderOpenOutlined />
                  <span>{group.name}</span>
                </div>
                {group.items.map(item => (
                  <div
                    key={item.path}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      padding: '4px 8px',
                      borderRadius: 4,
                    }}
                  >
                    <FileOutlined style={{ marginTop: 3, color: '#8c8c8c', flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div
                        title={item.path}
                        style={{
                          fontFamily: 'SFMono-Regular, Consolas, Monaco, monospace',
                          fontSize: 12,
                          color: '#262626',
                          lineHeight: '19px',
                          wordBreak: 'break-all',
                        }}
                      >
                        {item.path}
                      </div>
                      <div style={{ fontSize: 12, color: '#bfbfbf', lineHeight: '18px' }}>
                        {item.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </Spin>
    </div>
  );
};

export default PathPreview;
