import { Button, Result } from 'antd';
import { history } from '@umijs/max';
import React from 'react';

/**
 * 404 异常页
 *
 * @returns 页面元素
 */
const Exception404Page: React.FC = () => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <Result
        status="404"
        title="404"
        subTitle="抱歉，您访问的页面不存在"
        extra={
          <Button type="primary" onClick={() => history.replace('/')}>
            返回首页
          </Button>
        }
      />
    </div>
  );
};

export default Exception404Page;
