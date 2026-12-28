import { Spin } from 'antd';
import React, { useState } from 'react';

interface IframePageProps {
  /** 目标地址 */
  url?: string;
  /** 页面标题 */
  title?: string;
}

/**
 * 内链页面容器：使用 iframe 承载后端菜单配置的内链地址
 *
 * @param props 组件属性
 * @returns 页面元素
 */
const IframePage: React.FC<IframePageProps> = ({ url = '' }) => {
  const [loading, setLoading] = useState(true);

  return (
    <div style={{ height: '100%', minHeight: 'calc(100vh - 120px)', background: '#fff' }}>
      <Spin spinning={loading} wrapperClassName="h-full">
        <iframe
          src={url}
          style={{ width: '100%', height: 'calc(100vh - 120px)', border: 'none' }}
          onLoad={() => setLoading(false)}
          title="iframe"
        />
      </Spin>
    </div>
  );
};

export default IframePage;
