import { message } from 'antd';
import { makeCode } from '@/api/system/generator';
import { getPlatformAccessToken } from '@/utils/platformAuth';
import { downloadBlob } from '@/utils';

/**
 * 下载生成的代码压缩包（下载接口需要平台令牌）
 *
 * @param url 后端返回的下载地址
 * @returns Promise<void>
 */
const downloadGeneratorFile = async (url: string): Promise<void> => {
  try {
    const response = await fetch(url, {
      headers: {
        Authorization: getPlatformAccessToken() || '',
      },
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      message.error((error as any).msg || '下载失败');
      return;
    }
    const blob = await response.blob();
    downloadBlob(blob, 'saasadmin-curd.zip');
  } catch {
    message.error('下载失败');
  }
};

/**
 * 代码生成 Hook
 *
 * @param showLoading 是否显示加载提示
 * @returns 生成代码方法
 */
export default function useGenerator(showLoading = true) {
  /**
   * 生成代码
   *
   * @param id 代码生成记录 id
   * @param params 附加参数（如 tenant_id 目标租户）
   * @returns Promise<ResponseBody>
   */
  const generatorCode = (id: string | number, params: Record<string, any> = {}) => {
    const key = 'updatable';
    if (process.env.NODE_ENV === 'production') {
      message.error('生产环境无法使用代码生成！');
      return Promise.resolve(null);
    }
    showLoading && message.loading({ content: '正在生成...', key });
    return makeCode(id, params).then(async (response) => {
      const { data, msg } = response;
      if (response.code == 1) {
        if (data?.file) {
          // 下载接口需要平台令牌，先带 Authorization 拉取文件再触发浏览器下载
          await downloadGeneratorFile(data.file);
        }
        await message.success({ content: msg, key, duration: 1 });
        if (data?.menu_type == 1) {
          await message.success({ content: '菜单已构建，即将刷新页面', key, duration: 1 });
          setTimeout(() => {
            window.location.reload();
          }, 300);
        }
      } else {
        message.error({ content: msg, key, duration: 1 });
      }
      return response;
    });
  };
  return { generatorCode };
}
