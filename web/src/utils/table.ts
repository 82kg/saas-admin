import dayjs from 'dayjs';
import type { ProColumns } from '@ant-design/pro-components';

/**
 * 将 ProTable 搜索参数转换为后端接口参数
 *
 * - current -> page，保留 pageSize
 * - Dayjs 值格式化为字符串
 * - 日期范围数组格式化为 ['YYYY-MM-DD', 'YYYY-MM-DD']
 * - 过滤空值
 *
 * @param params ProTable 传入的查询参数
 * @returns 后端接口查询参数
 */
export function normalizeQueryParams(params: Record<string, any>): Record<string, any> {
  const { current, pageSize, ...rest } = params || {};
  const result: Record<string, any> = {};
  if (current !== undefined) result.page = current;
  if (pageSize !== undefined) result.pageSize = pageSize;

  for (const [key, value] of Object.entries(rest)) {
    if (value === undefined || value === null || value === '') continue;
    if (dayjs.isDayjs(value)) {
      const format = value.hour() || value.minute() || value.second() ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD';
      result[key] = value.format(format);
    } else if (Array.isArray(value)) {
      // 日期范围数组（可能是 dayjs 或字符串）
      if (value.length === 2 && (dayjs.isDayjs(value[0]) || dayjs.isDayjs(value[1]))) {
        result[key] = value.map(v => (dayjs.isDayjs(v) ? v.format('YYYY-MM-DD') : v));
      } else if (value.length > 0) {
        result[key] = value;
      }
    } else {
      result[key] = value;
    }
  }
  return result;
}

interface TableRequestOptions {
  /** 额外的参数转换 */
  transformParams?: (params: Record<string, any>) => Record<string, any>;
  /** 树形接口：直接返回数组，不处理分页 */
  isTree?: boolean;
  /** 响应数据回调 */
  onResponse?: (res: ResponseBody) => void;
}

/**
 * 创建 ProTable request 函数，适配后端分页结构
 *
 * @param api 后端列表接口
 * @param options 配置项
 * @returns ProTable 的 request 回调
 */
export function createTableRequest<T = any>(
  api: (params: Record<string, any>) => Promise<any>,
  options: TableRequestOptions = {},
) {
  return async (params: Record<string, any>) => {
    const query = normalizeQueryParams(params);
    const finalQuery = options.transformParams ? options.transformParams(query) : query;
    try {
      const res: ResponseBody = await api(finalQuery);
      options.onResponse?.(res);
      if (res?.code !== 1) {
        return { data: [], total: 0, success: false };
      }
      if (options.isTree || Array.isArray(res.data)) {
        return { data: res.data || [], success: true };
      }
      const pageData = res.data || {};
      return {
        data: pageData.data || [],
        total: pageData.total || 0,
        success: true,
      };
    } catch (error) {
      console.error('[table] 请求失败', error);
      return { data: [], total: 0, success: false };
    }
  };
}

/**
 * 为字典/状态等字段生成 ProTable 列配置的搜索选项
 *
 * @param options 选项数组
 * @returns ProTable 列 search 使用的 valueEnum 映射
 */
export function toValueEnum(options: Array<{ label: string; value: any }>): Record<string, any> {
  const result: Record<string, any> = {};
  options.forEach(item => {
    result[String(item.value)] = { text: item.label };
  });
  return result;
}

/**
 * 简单的文本渲染列，带省略号提示
 *
 * @param title 列标题
 * @param dataIndex 字段名
 * @returns 列配置
 */
export function textColumn(title: string, dataIndex: string): ProColumns<any> {
  return {
    title,
    dataIndex,
    ellipsis: true,
  };
}
