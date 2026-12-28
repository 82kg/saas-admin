import { PictureOutlined, LinkOutlined } from '@ant-design/icons';
import { Button, Image, Input, Upload, message } from 'antd';
import type { UploadProps } from 'antd';
import React, { useState } from 'react';
import request from '@/utils/request';

export interface NoteFile {
  uid: string | number;
  id?: string | number;
  url?: string;
  name?: string;
  status?: string;
  response?: any;
  [key: string]: any;
}

interface SNoteEditorProps {
  /** 文本内容 */
  value?: string;
  onChange?: (value: string) => void;
  /** 文件 ID（逗号分隔或数组） */
  fileId?: string | number | Array<string | number>;
  onUpdateFileId?: (value: string | Array<string | number>) => void;
  /** 附件列表 */
  fileList?: NoteFile[];
  onUpdateFileList?: (list: NoteFile[]) => void;
  /** 是否允许上传图片/附件 */
  showUpload?: boolean | { image?: boolean; file?: boolean };
  /** 最少行数 */
  rows?: number;
  multiple?: boolean;
  maxCount?: number;
  /** 是否输出为数组形式的 fileId */
  toArray?: boolean;
}

/**
 * 文本域 + 图片/附件上传组件
 *
 * @param props 组件属性
 * @returns 组件元素
 */
const SNoteEditor: React.FC<SNoteEditorProps> = ({
  value = '',
  onChange,
  fileId: externalFileId,
  onUpdateFileId,
  fileList: externalFileList = [],
  onUpdateFileList,
  showUpload = true,
  rows = 3,
  multiple = true,
  maxCount = 10,
  toArray,
}) => {
  const [text, setText] = useState(value || '');
  const [imageList, setImageList] = useState<NoteFile[]>([]);
  const [attachList, setAttachList] = useState<NoteFile[]>([]);
  const [previewImage, setPreviewImage] = useState('');
  const [previewVisible, setPreviewVisible] = useState(false);

  // 外部值变化时同步
  React.useEffect(() => {
    setText(value || '');
  }, [value]);

  // 外部文件列表变化时按图片/附件拆分
  React.useEffect(() => {
    const images = externalFileList.filter(file => /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.url || ''));
    const files = externalFileList.filter(file => !/\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.url || ''));
    setImageList(images);
    setAttachList(files);
  }, [externalFileList]);

  // 计算文件 id
  const fileIds = React.useMemo(() => {
    const all = attachList.concat(imageList);
    const ids: Array<string | number> = [];
    all.forEach(file => {
      if (file.status === 'error') return;
      if (file.id) ids.push(file.id);
    });
    return toArray ? ids : ids.join(',');
  }, [attachList, imageList, toArray]);

  // 触发外部回调
  const emitChange = (nextImages: NoteFile[], nextFiles: NoteFile[]) => {
    const all = nextFiles.concat(nextImages);
    onUpdateFileList?.(all);
    onUpdateFileId?.(fileIds);
  };

  /**
   * 自定义上传请求
   *
   * @param type 上传类型 image | file
   * @returns customRequest 处理函数
   */
  const makeCustomRequest =
    (type: 'image' | 'file'): UploadProps['customRequest'] =>
    (options: any) => {
      const { file, onSuccess, onError } = options;
      const formData = new FormData();
      formData.append('file', file);
      request
        .post(type === 'image' ? 'upload/image' : 'upload/attachment', formData)
        .then((res: any) => {
          if (res?.code === 1) {
            onSuccess?.(res, file);
          } else {
            message.error(res?.msg || '上传失败');
            onError?.(new Error(res?.msg || '上传失败'));
          }
        })
        .catch((error: any) => onError?.(error));
      return { abort: () => {} };
    };

  /**
   * 处理上传列表变化
   *
   * @param type 类型
   * @param info 上传信息
   * @returns void
   */
  const handleUploadChange =
    (type: 'image' | 'file'): UploadProps['onChange'] =>
    (info) => {
      const next = info.fileList.map((file: any) => {
        const item = { ...file };
        if (item.response?.data) {
          item.url = item.response.data.url;
          item.id = item.response.data.id;
        }
        return item;
      });
      if (type === 'image') {
        setImageList(next);
        emitChange(next, attachList);
      } else {
        setAttachList(next);
        emitChange(imageList, next);
      }
    };

  /**
   * 处理粘贴图片上传
   *
   * @param e 粘贴事件
   * @returns void
   */
  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!showUpload) return;
    const items = e.clipboardData?.items;
    if (!items || items.length === 0) return;
    let imageFile: File | null = null;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        imageFile = items[i].getAsFile();
        break;
      }
    }
    if (!imageFile) return;
    e.preventDefault();
    const formData = new FormData();
    formData.append('file', imageFile);
    try {
      const res: any = await request.post('upload/image', formData);
      if (res?.code === 1 && res.data) {
        const fileItem: NoteFile = { uid: res.data.id, ...res.data };
        const next = [...imageList, fileItem];
        setImageList(next);
        emitChange(next, attachList);
        message.success({ content: '图片上传成功', duration: 1.5 });
      }
    } catch {
      // 错误已由拦截器处理
    }
  };

  // 是否显示图片/附件上传
  const showImageUpload = showUpload === true || (typeof showUpload === 'object' && showUpload.image);
  const showFileUpload = showUpload === true || (typeof showUpload === 'object' && showUpload.file);

  return (
    <div style={{ padding: 10, border: '1px solid #d9d9d9', borderRadius: 6, background: '#fff' }}>
      <Input.TextArea
        value={text}
        rows={rows}
        autoSize={{ minRows: rows, maxRows: 20 }}
        style={{ resize: 'none', border: 'none', boxShadow: 'none' }}
        onChange={(e) => {
          setText(e.target.value);
          onChange?.(e.target.value);
        }}
        onPaste={handlePaste}
      />
      {(showImageUpload || showFileUpload) && (
        <div style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
          {showImageUpload && (
            <Upload
              listType="picture-card"
              accept="image/*"
              multiple={multiple}
              maxCount={multiple ? maxCount : 1}
              customRequest={makeCustomRequest('image')}
              fileList={imageList as any}
              onChange={handleUploadChange('image')}
              onPreview={(file) => {
                if (file.url) {
                  setPreviewImage(file.url);
                  setPreviewVisible(true);
                }
              }}
              style={{ display: 'inline-block' }}
            >
              <div>
                <PictureOutlined />
                <div>图片</div>
              </div>
            </Upload>
          )}
          {showFileUpload && (
            <Upload
              multiple={multiple}
              maxCount={maxCount}
              customRequest={makeCustomRequest('file')}
              fileList={attachList as any}
              onChange={handleUploadChange('file')}
            >
              <Button icon={<LinkOutlined />}>附件</Button>
            </Upload>
          )}
        </div>
      )}
      <Image
        style={{ display: 'none' }}
        src={previewImage}
        preview={{
          visible: previewVisible,
          onVisibleChange: (value) => setPreviewVisible(value),
        }}
      />
    </div>
  );
};

export default SNoteEditor;
