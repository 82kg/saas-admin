import request from '@/utils/request';

/**
 * 获取登录日志列表
 *
 * @param params 分页与搜索参数
 * @returns 分页数据
 */
export function getLoginLogList(params: Record<string, any>) {
  return request.get('login_log', { params }) as unknown as Promise<ResponseBody<PageResult>>;
}

/**
 * 清空登录日志
 *
 * @returns 清空结果
 */
export function clear() {
  return request.delete('login_log/clear') as unknown as Promise<ResponseBody>;
}

/**
 * 批量删除登录日志
 *
 * @param id 日志 id（多个以逗号分隔）
 * @returns 删除结果
 */
export function destroy(id: string | number) {
  return request.post('login_log/delete', { id }) as unknown as Promise<ResponseBody>;
}

/**
 * 导出登录日志
 *
 * @returns 文件流响应
 */
export function exportData() {
  return request.post('login_log/export', null, { responseType: 'blob' }) as any;
}
