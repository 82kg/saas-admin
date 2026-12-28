import React, { useEffect, useRef, useState } from 'react';
import { message } from 'antd';
import '@wangeditor/editor/dist/css/style.css';
import { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor';
import { Editor, Toolbar } from '@wangeditor/editor-for-react';

interface SEditorProps {
  /** 富文本内容（HTML） */
  value?: string;
  onChange?: (value: string) => void;
  /** 编辑器高度 */
  height?: number | string;
}

/**
 * 富文本编辑器组件（基于 wangEditor）
 *
 * @param props 编辑器属性
 * @returns 编辑器元素
 */
const SEditor: React.FC<SEditorProps> = ({ value = '', onChange, height = 400 }) => {
  const [editor, setEditor] = useState<IDomEditor | null>(null);

  // 组件卸载时销毁编辑器，避免内存泄漏
  useEffect(() => {
    return () => {
      if (editor) {
        editor.destroy();
        setEditor(null);
      }
    };
  }, [editor]);

  const toolbarConfig: Partial<IToolbarConfig> = {
    excludeKeys: ['group-more-style', 'group-image', 'group-video'],
  };

  const editorConfig: Partial<IEditorConfig> = {
    placeholder: '请输入内容...',
  };

  return (
    <div style={{ border: '1px solid #d9d9d9', borderRadius: 6, zIndex: 99, overflow: 'hidden' }}>
      <Toolbar
        editor={editor}
        defaultConfig={toolbarConfig}
        mode="default"
        style={{ borderBottom: '1px solid #d9d9d9' }}
      />
      <Editor
        defaultConfig={editorConfig}
        value={value}
        onCreated={setEditor}
        onChange={(editorInstance) => onChange?.(editorInstance.getHtml())}
        mode="default"
        style={{ height: typeof height === 'number' ? `${height}px` : height, overflowY: 'hidden' }}
      />
    </div>
  );
};

export default SEditor;
