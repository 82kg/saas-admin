import { Button, Result } from 'antd';
import { history } from '@umijs/max';
import React from 'react';

/**
 * 页面组件未找到提示页
 *
 * @returns 页面元素
 */
const NotFoundComponentPage: React.FC = () => {
  return (
    <Result
      status="404"
      title="很抱歉，您尝试访问的组件未能找到"
      subTitle="组件加载出错，请检查路径是否有误"
      extra={
        <Button type="primary" onClick={() => history.replace('/')}>
          返回首页
        </Button>
      }
    />
  );
};

export default NotFoundComponentPage;
