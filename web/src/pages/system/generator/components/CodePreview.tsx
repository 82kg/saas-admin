import { CopyOutlined } from '@ant-design/icons';
import { Button, Modal, Tabs, message } from 'antd';
import hljs from 'highlight.js';
import React, { useMemo, useState } from 'react';

interface CodeItem {
  name: string;
  type?: string;
  content: string;
}

interface CodePreviewProps {
  open: boolean;
  code: CodeItem[];
  onClose: () => void;
}

/**
 * 代码预览弹窗：按文件标签展示高亮代码并支持复制
 *
 * @param props 组件属性
 * @returns 弹窗元素
 */
const CodePreview: React.FC<CodePreviewProps> = ({ open, code, onClose }) => {
  const [activeTab, setActiveTab] = useState('index0');

  /**
   * 复制代码内容
   *
   * @param text 代码文本
   * @returns Promise<void>
   */
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      message.success('复制成功');
    } catch {
      message.error('复制失败');
    }
  };

  /**
   * 将代码内容高亮为 HTML
   *
   * @param item 代码项
   * @returns 高亮后的 HTML
   */
  const highlight = (item: CodeItem): string => {
    try {
      return hljs.highlightAuto(item.content || '').value;
    } catch {
      return item.content || '';
    }
  };

  const tabs = useMemo(
    () =>
      (code || []).map((item, index) => ({
        key: `index${index}`,
        label: item.name,
        children: (
          <div style={{ display: 'flex', height: '65vh' }}>
            <div style={{ flex: 1, overflow: 'auto', background: '#f6f8fa', padding: 12, borderRadius: 4 }}>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                <code dangerouslySetInnerHTML={{ __html: highlight(item) }} />
              </pre>
            </div>
            <div style={{ marginLeft: 8 }}>
              <Button type="link" icon={<CopyOutlined />} onClick={() => handleCopy(item.content)}>
                复制
              </Button>
            </div>
          </div>
        ),
      })),
    [code],
  );

  return (
    <Modal title="代码预览" open={open} width={1050} footer={null} style={{ top: 50 }} onCancel={onClose}>
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabs} />
    </Modal>
  );
};

export default CodePreview;
