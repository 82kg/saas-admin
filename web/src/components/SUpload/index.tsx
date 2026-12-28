import { PlusOutlined, EyeOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, Image, message, Upload } from 'antd';
import type { UploadProps } from 'antd';
import React, { useState } from 'react';
import request, { API_BASE_URL } from '@/utils/request';
import { buildUUID } from '@/utils';

type ShowType = 'button' | 'image' | 'avatar';

export interface FileItem {
  id?: string | number;
  uid: string | number;
  url?: string;
  name?: string;
  status?: string;
  response?: any;
  [key: string]: any;
}

interface SUploadProps {
  /** 显示类型 button | image | avatar */
  showType?: ShowType;
  /** 文件地址（单个/多个以逗号分隔），与 fileList 二选一 */
  fileUrl?: string;
  /** 受控值（Form.Item 注入的 value，为逗号分隔的 URL 字符串） */
  value?: string;
  /** 文件列表 */
  fileList?: FileItem[];
  /** 是否多选 */
  multiple?: boolean;
  /** 上传接口地址（默认按图片/文件区分） */
  action?: string;
  /** 上传按钮文字 */
  uploadText?: string;
  /** accept 限制 */
  accept?: string;
  /** 值变化回调（兼容 Form.Item 注入的 onChange，回传逗号分隔的 URL 字符串） */
  onChange?: (url: string) => void;
  /** fileUrl 变化回调 */
  onUpdateFileUrl?: (url: string) => void;
  /** fileList 变化回调 */
  onUpdateFileList?: (list: FileItem[]) => void;
  /** 上传前校验 */
  beforeUpload?: (file: File) => boolean | Promise<boolean>;
  disabled?: boolean;
}

/**
 * 统一上传组件（图片、头像、文件），支持 v-model 风格受控
 *
 * @param props 上传属性
 * @returns 上传组件
 */
const SUpload: React.FC<SUploadProps> = ({
  showType = 'button',
  fileUrl = '',
  value,
  fileList,
  multiple = true,
  action,
  uploadText,
  accept,
  onChange,
  onUpdateFileUrl,
  onUpdateFileList,
  beforeUpload,
  disabled,
}) => {
  const [list, setList] = useState<FileItem[]>([]);
  const [previewUrl, setPreviewUrl] = useState('');
  const isImageType = ['avatar', 'image'].includes(showType);
  // 同时兼容 fileUrl 与 Form.Item 注入的 value
  const currentUrl = fileUrl || value || '';

  // 同步 fileUrl / value / fileList 到内部状态
  React.useEffect(() => {
    if (fileList && fileList.length > 0) {
      setList(fileList);
      return;
    }
    if (currentUrl) {
      const urls = currentUrl.split(',').filter(Boolean);
      setList(
        urls.map(url => ({
          url,
          uid: buildUUID(),
          name: url,
        })),
      );
    } else {
      setList([]);
    }
  }, [currentUrl, fileList]);

  // 上传接口地址：优先使用 props.action，否则按类型区分
  const uploadUrl = action || (isImageType ? 'upload/image' : 'upload/file');

  /**
   * 自定义上传请求，走统一请求实例携带鉴权令牌
   *
   * @param options antd Upload 的 customRequest 参数
   * @returns 可中止对象
   */
  const customRequest: UploadProps['customRequest'] = (options: any) => {
    const { file, onSuccess, onError, onProgress } = options;
    const formData = new FormData();
    formData.append('file', file);
    request
      .post(uploadUrl, formData, {
        onUploadProgress: ({ total, loaded }) => {
          onProgress?.({ percent: Math.round((loaded / (total || 1)) * 100) }, file);
        },
      })
      .then((response: any) => {
        if (response?.code === 1) {
          onSuccess?.(response, file);
        } else {
          message.error(response?.msg || '上传失败');
          onError?.(new Error(response?.msg || '上传失败'));
        }
      })
      .catch((error: any) => {
        onError?.(error);
      });
    return { abort: () => {} };
  };

  /**
   * 上传状态变化时同步内部列表与回传值
   *
   * @param info 上传变更信息
   * @returns void
   */
  const handleChange: UploadProps['onChange'] = (info) => {
    const nextList = info.fileList.map((file: any) => {
      const item = { ...file };
      if (item.response?.data) {
        item.url = item.response.data.url;
        item.id = item.response.data.id;
      }
      return item;
    });
    setList(nextList);
    const urls = nextList
      .filter(file => file.status !== 'error')
      .map(file => file.url)
      .filter(Boolean);
    const urlStr = urls.join(',');
    onUpdateFileUrl?.(urlStr);
    onUpdateFileList?.(nextList);
    // Form.Item 约定的受控回调，只回传 URL 字符串，避免把上传文件对象写入表单值
    onChange?.(urlStr);
  };

  /**
   * 移除头像 / 清空单图
   *
   * @returns void
   */
  const clearUploadFile = () => {
    setList([]);
    onUpdateFileUrl?.('');
    onUpdateFileList?.([]);
    onChange?.('');
  };

  // 头像模式预览
  if (showType === 'avatar') {
    const avatarUrl = list[0]?.url || '';
    return (
      <div style={{ display: 'inline-block' }}>
        <Upload
          listType="picture-card"
          showUploadList={false}
          accept={accept || 'image/*'}
          multiple={false}
          maxCount={1}
          customRequest={customRequest}
          beforeUpload={beforeUpload as any}
          disabled={disabled}
          fileList={list as any}
          onChange={handleChange}
        >
          {avatarUrl ? (
            <div style={{ position: 'relative', width: 90, height: 90 }}>
              <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  background: 'rgba(0,0,0,0.45)',
                  color: '#fff',
                }}
              >
                <EyeOutlined onClick={(e) => { e.stopPropagation(); setPreviewUrl(avatarUrl); }} />
                <DeleteOutlined onClick={(e) => { e.stopPropagation(); clearUploadFile(); }} />
              </div>
            </div>
          ) : (
            <div>
              <PlusOutlined />
              <div style={{ marginTop: 8 }}>上传</div>
            </div>
          )}
        </Upload>
        {previewUrl && (
          <Image
            style={{ display: 'none' }}
            src={previewUrl}
            preview={{ visible: true, onVisibleChange: (v) => !v && setPreviewUrl('') }}
          />
        )}
      </div>
    );
  }

  // 图片模式
  if (showType === 'image') {
    return (
      <Upload
        listType="picture-card"
        accept={accept || 'image/*'}
        multiple={multiple}
        maxCount={multiple ? undefined : 1}
        customRequest={customRequest}
        beforeUpload={beforeUpload as any}
        disabled={disabled}
        fileList={list as any}
        onChange={handleChange}
        onPreview={(file) => file.url && setPreviewUrl(file.url)}
      >
        <div>
          <PlusOutlined />
          <div style={{ marginTop: 8 }}>{uploadText || '上传图片'}</div>
        </div>
      </Upload>
    );
  }

  // 按钮 / 文件列表模式
  return (
    <Upload
      multiple={multiple}
      customRequest={customRequest}
      beforeUpload={beforeUpload as any}
      disabled={disabled}
      fileList={list as any}
      onChange={handleChange}
      onPreview={(file) => file.url && window.open(file.url)}
    >
      <Button type="primary" icon={<UploadOutlined />}>
        {uploadText || '上传'}
      </Button>
    </Upload>
  );
};

export default SUpload;
