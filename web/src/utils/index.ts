import dayjs from 'dayjs';

/**
 * 判断是否为字符串
 *
 * @param val 待判断值
 * @returns 是否为字符串
 */
export function isString(val: unknown): val is string {
  return typeof val === 'string' || val instanceof String;
}

/**
 * 判断是否为纯对象
 *
 * @param val 待判断值
 * @returns 是否为对象
 */
export function isObject(val: unknown): val is Record<string, any> {
  return Object.prototype.toString.call(val) === '[object Object]';
}

/**
 * 判断是否为数组
 *
 * @param val 待判断值
 * @returns 是否为数组
 */
export function isArray(val: unknown): val is any[] {
  return Array.isArray(val);
}

/**
 * 判断是否为函数
 *
 * @param val 待判断值
 * @returns 是否为函数
 */
export function isFunction(val: unknown): val is (...args: any[]) => any {
  return typeof val === 'function';
}

/**
 * 判断是否为空（null / undefined / 空字符串 / 空数组 / 空对象）
 *
 * @param val 待判断值
 * @returns 是否为空
 */
export function isEmpty(val: unknown): boolean {
  if (val === null || val === undefined || val === '') return true;
  if (isArray(val)) return val.length === 0;
  if (isObject(val)) return Object.keys(val).length === 0;
  return false;
}

/**
 * 判断是否为 URL 地址
 *
 * @param url 待判断字符串
 * @param protocols 允许的协议
 * @returns 是否为有效 URL
 */
export function isURL(url: string, protocols: string[] = ['http:', 'https:']): boolean {
  try {
    const urlObj = new URL(url);
    return protocols.includes(urlObj.protocol);
  } catch {
    return false;
  }
}

/**
 * 判断是否为 http(s) 链接（兼容旧 httpReg）
 *
 * @param url 待判断字符串
 * @returns 是否为外部链接地址
 */
export function httpReg(url: string): boolean {
  const reg = /^(\/http|\/https|http|https|ftp|):\/\/([\w.]+\/?)\S*/;
  return reg.test(url);
}

/**
 * 生成随机字符串
 *
 * @param length 长度
 * @returns 随机字符串
 */
export function generateRandomStr(length = 8): string {
  const characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    result += characters[randomIndex];
  }
  return result;
}

/**
 * 生成 UUID
 *
 * @returns 32 位十六进制字符串
 */
export function buildUUID(): string {
  const hexList: string[] = [];
  for (let i = 0; i <= 15; i++) {
    hexList[i] = i.toString(16);
  }
  let uuid = '';
  for (let i = 1; i <= 36; i++) {
    if (i === 9 || i === 14 || i === 19 || i === 24) {
      uuid += '-';
    } else if (i === 15) {
      uuid += '4';
    } else if (i === 20) {
      uuid += hexList[(Math.random() * 4) | 8];
    } else {
      uuid += hexList[(Math.random() * 16) | 0];
    }
  }
  return uuid.replace(/-/g, '');
}

/**
 * 递归遍历树结构
 *
 * @param data 树数据
 * @param callback 回调函数，接收当前节点、父节点、深度
 * @returns void
 */
export function treeEach(
  data: Array<any>,
  callback: (item: any, parent: any, depth: number) => void,
): void {
  const inFn = (list: Array<any>, parentMenu: any, depth: number) => {
    for (const item of list) {
      callback(item, parentMenu, depth);
      if (item.children && item.children.length > 0) {
        inFn(item.children, item, depth + 1);
      }
    }
  };
  inFn(data, null, 1);
}

/**
 * 扁平数组转换为树结构
 *
 * @param list 扁平列表
 * @param config 字段配置
 * @returns 树形数组
 */
export function listToTree<T = any>(
  list: any[],
  config: { id?: string; children?: string; pid?: string } = {},
): T[] {
  const { id = 'id', children = 'children', pid = 'pid' } = config;
  const nodeMap = new Map<any, any>();
  const result: T[] = [];

  for (const node of list) {
    node[children] = node[children] || [];
    nodeMap.set(node[id], node);
  }
  for (const node of list) {
    const parent = nodeMap.get(node[pid]);
    (parent ? parent[children] : result).push(node);
  }
  return result;
}

/**
 * 树结构展开为列表
 *
 * @param tree 树形数组
 * @param config 字段配置
 * @returns 扁平列表
 */
export function treeToList<T = any>(tree: any[], config: { children?: string } = {}): T {
  const { children = 'children' } = config;
  const result: any = [...tree];
  for (let i = 0; i < result.length; i++) {
    if (!result[i][children]) continue;
    result.splice(i + 1, 0, ...result[i][children]);
  }
  return result;
}

/**
 * 过滤树的空子节点
 *
 * @param tree 树形数组
 * @param func 过滤回调，返回 true 则保留节点
 * @returns 过滤后的树
 */
export function filterTree<T = any>(
  tree: T[],
  func: (n: T) => boolean,
  config: { children?: string } = {},
): T[] {
  const { children = 'children' } = config;
  const listFilter = (list: T[]) =>
    list
      .map((node: any) => ({ ...node }))
      .filter(node => {
        node[children] = node[children] && listFilter(node[children]);
        return func(node) || (node[children] && node[children].length);
      });
  return listFilter(tree);
}

/**
 * 将文件对象转为可下载的 blob 并触发浏览器下载
 *
 * @param blob 文件流
 * @param filename 文件名
 * @returns void
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const href = URL.createObjectURL(blob);
  const aLink = document.createElement('a');
  aLink.href = href;
  aLink.setAttribute('download', filename);
  document.body.appendChild(aLink);
  aLink.click();
  document.body.removeChild(aLink);
  URL.revokeObjectURL(href);
}

/**
 * 从下载响应的 Content-Disposition 头解析文件名并触发下载
 *
 * @param response axios 原始响应
 * @param mimeType 文件 MIME 类型
 * @returns void
 */
export function download(
  response: { data: Blob; headers: { [key: string]: string } },
  mimeType = 'csv',
): void {
  const mimeMap: Record<string, string> = {
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    zip: 'application/zip',
    csv: 'application/vnd.ms-excel;charset=utf-8',
  };
  const contentDisposition = decodeURI(response.headers['content-disposition'] || '');
  const patt = new RegExp('filename=([^;]+\\.[^\\.;]+);*');
  const result = patt.exec(contentDisposition);
  let fileName = result ? result[1] ?? '' : `export-${Date.now()}.${mimeType}`;
  fileName = fileName.replace(/"/g, '');
  const blob = new Blob([response.data], { type: mimeMap[mimeType] });
  downloadBlob(blob, fileName);
}

/**
 * 转换时间范围参数为后端可识别的字符串数组
 *
 * @param range 日期范围（dayjs 或字符串）
 * @param withTime 是否包含时分秒
 * @returns 形如 ['2024-01-01 00:00:00', '2024-01-31 23:59:59'] 的数组
 */
export function formatDateRange(
  range: any,
  withTime = false,
): [string, string] | undefined {
  if (!range || !Array.isArray(range) || range.length !== 2) return undefined;
  const format = withTime ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD';
  return [dayjs(range[0]).format(format), dayjs(range[1]).format(format)];
}

/**
 * 获取对象中指定字段的值（类似 lodash get 的简单实现）
 *
 * @param obj 目标对象
 * @param path 字段路径，点号分隔
 * @param defaultValue 默认值
 * @returns 字段值
 */
export function getField(obj: any, path: string, defaultValue: any = undefined): any {
  if (!obj || !path) return defaultValue;
  const keys = path.split('.');
  let result = obj;
  for (const key of keys) {
    if (result === null || result === undefined) return defaultValue;
    result = result[key];
  }
  return result === undefined ? defaultValue : result;
}

/**
 * 获取当前时间问候语
 *
 * @returns 问候语字符串
 */
export function timeFix(): string {
  const time = new Date();
  const hour = time.getHours();
  return hour < 9
    ? '早上好'
    : hour <= 11
      ? '上午好'
      : hour <= 13
        ? '中午好'
        : hour < 20
          ? '下午好'
          : '晚上好';
}

/**
 * 获取环境模式标识
 *
 * @returns 'development' 或 'production'
 */
export function getEnv(): string {
  return process.env.NODE_ENV || 'development';
}
