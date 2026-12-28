import request from '@/utils/platformRequest';

/**
 * 获取所有数据表
 *
 * @param params 分页与搜索参数
 * @returns 数据表列表
 */
export function getAllTable(params: Record<string, any>) {
  return request.get('generator/getAllTable', { params }) as unknown as Promise<ResponseBody<any>>;
}

/**
 * 获取代码生成器列表
 *
 * @param params 分页与搜索参数
 * @returns 分页数据
 */
export function getList(params?: Record<string, any>) {
  return request.get('generator', { params }) as unknown as Promise<ResponseBody<PageResult>>;
}

/**
 * 导入数据表（保存生成记录）
 *
 * @param data 选中的数据表信息
 * @returns 新生成记录 id
 */
export function save(data: Record<string, any>) {
  return request.post('generator', data) as unknown as Promise<ResponseBody<{ id: number | string }>>;
}

/**
 * 更新生成配置
 *
 * @param data 配置数据（需包含 id）
 * @returns 更新结果
 */
export function update(data: Record<string, any>) {
  return request.put(`generator/${data.id}`, data) as unknown as Promise<ResponseBody>;
}

/**
 * 删除生成记录
 *
 * @param id 记录 id
 * @returns 删除结果
 */
export function destroy(id: string | number) {
  return request.delete(`generator/${id}`) as unknown as Promise<ResponseBody>;
}

/**
 * 获取编辑数据
 *
 * @param id 记录 id
 * @returns 生成配置及字段列表
 */
export function getEdit(id: string | number) {
  return request.get(`generator/${id}/edit`) as unknown as Promise<ResponseBody>;
}

/**
 * 生成代码
 *
 * @param id 代码生成记录 id
 * @param params 附加参数（如 tenant_id 目标租户）
 * @returns 生成结果（含下载地址或菜单构建标记）
 */
export function makeCode(id: string | number, params: Record<string, any> = {}) {
  return request.post(`generator/makeCode/${id}`, params) as unknown as Promise<ResponseBody<any>>;
}

/**
 * 预览代码
 *
 * @param id 代码生成记录 id
 * @param params 附加参数（如 tenant_id 目标租户）
 * @returns 代码文件数组
 */
export function preview(id: string | number, params: Record<string, any> = {}) {
  return request.get(`generator/preview/${id}`, { params }) as unknown as Promise<ResponseBody<any[]>>;
}

/**
 * 获取目标租户的菜单树（平台生成器选择父级菜单）
 *
 * @param params 查询参数（tenant_id）
 * @returns 菜单树
 */
export function getGeneratorMenus(params: Record<string, any> = {}) {
  return request.get('generator/menus', { params }) as unknown as Promise<ResponseBody<any[]>>;
}

/**
 * 获取目标租户的字典类型列表（平台生成器字段管理）
 *
 * @param params 查询参数（tenant_id）
 * @returns 字典类型列表
 */
export function getGeneratorDictTypes(params: Record<string, any> = {}) {
  return request.get('generator/dictTypes', { params }) as unknown as Promise<ResponseBody<any[]>>;
}

/**
 * 预览生成目录
 *
 * @param params 表单当前参数
 * @returns 各文件的生成路径列表
 */
export function previewPath(params: Record<string, any>) {
  return request.get('generator/previewPath', { params }) as unknown as Promise<ResponseBody<any[]>>;
}

/**
 * 删除字段
 *
 * @param id 字段记录 id
 * @returns 删除结果
 */
export function deleteFiled(id: string | number) {
  return request.delete(`generator/deleteFiled/${id}`) as unknown as Promise<ResponseBody>;
}
