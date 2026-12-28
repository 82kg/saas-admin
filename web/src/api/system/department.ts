import request from '@/utils/request';

/**
 * 获取部门列表
 *
 * @param params 查询参数
 * @returns 部门树
 */
export function getDeptList(params?: Record<string, any>) {
  return request.get('department', { params }) as unknown as Promise<ResponseBody<any[]>>;
}

/**
 * 保存部门（有 id 走 PUT，无 id 走 POST）
 *
 * @param data 部门数据
 * @returns 保存结果
 */
export function save(data: Record<string, any>) {
  return request({
    url: data.id ? `department/${data.id}` : 'department',
    method: data.id ? 'put' : 'post',
    data,
  }) as unknown as Promise<ResponseBody>;
}

/**
 * 删除部门
 *
 * @param id 部门 id
 * @returns 删除结果
 */
export function destroy(id: string | number) {
  return request.delete(`department/${id}`) as unknown as Promise<ResponseBody>;
}

/**
 * 获取修改的数据
 *
 * @param id 部门 id
 * @returns 部门详情
 */
export function getEdit(id: string | number) {
  return request.get(`department/${id}/edit`) as unknown as Promise<ResponseBody>;
}
