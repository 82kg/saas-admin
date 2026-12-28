import request from '@/utils/request';

/**
 * 获取操作日志列表
 *
 * @param params 分页与搜索参数
 * @returns 分页数据
 */
export function getOperateLogList(params: Record<string, any>) {
  return request.get('operate_log', { params }) as unknown as Promise<ResponseBody<PageResult>>;
}

/**
 * 清空操作日志
 *
 * @returns 清空结果
 */
export function clear() {
  return request.delete('operate_log/clear') as unknown as Promise<ResponseBody>;
}

/**
 * 批量删除操作日志
 *
 * @param id 日志 id（多个以逗号分隔）
 * @returns 删除结果
 */
export function destroy(id: string | number) {
  return request.post('operate_log/delete', { id }) as unknown as Promise<ResponseBody>;
}
