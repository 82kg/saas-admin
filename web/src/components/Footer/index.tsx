import React from 'react';

/**
 * 页面底部版权信息
 *
 * @returns 底部元素
 */
const Footer: React.FC = () => {
  const year = new Date().getFullYear();
  return (
    <div style={{ padding: '16px 24px', textAlign: 'center', color: '#888', fontSize: 12 }}>
      Copyright © {year}{' '}
      <a href="https://github.com/82kg/saas-admin" target="_blank" rel="noopener noreferrer">
        SaasAdmin
      </a>
    </div>
  );
};

export default Footer;
