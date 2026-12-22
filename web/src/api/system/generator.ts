import request from "@/utils/platformRequest";

/**
 * 获取所有数据表
 * @param params
 */
export function getAllTable(params: Recordable) {
  return request.get("generator/getAllTable", { params });
}

/**
 * 获取代码生成器列表
 * @param params
 */
export function getList(params?: Recordable) {
  return request.get("generator", { params });
}

/**
 * 保存
 * @param data
 */
export function save(data: Recordable) {
  return request.post("generator", data);
}

/**
 * 更新
 * @param data
 */
export function update(data: Recordable) {
  return request.put(`generator/${data.id}`, data);
}

/**
 * 删除
 * @param id
 */
export function destroy(id: string) {
  return request.delete(`generator/${id}`);
}

/**
 * 获取修改的数据
 * @param id
 */
export function getEdit(id: string) {
  return request.get(`generator/${id}/edit`);
}

/**
 * 生成代码
 * @param id 代码生成记录id
 * @param params 附加参数（如 tenant_id 目标租户）
 */
export function makeCode(id: string, params: Recordable = {}) {
  return request.post(`generator/makeCode/${id}`, params);
}

/**
 * 预览代码
 * @param id 代码生成记录id
 * @param params 附加参数（如 tenant_id 目标租户）
 */
export function preview(id: string, params: Recordable = {}) {
  return request.get(`generator/preview/${id}`, { params });
}

/**
 * 获取目标租户的菜单树（平台生成器选择父级菜单）
 * @param params 查询参数（tenant_id）
 */
export function getGeneratorMenus(params: Recordable = {}) {
  return request.get("generator/menus", { params });
}

/**
 * 获取目标租户的字典类型列表（平台生成器字段管理）
 * @param params 查询参数（tenant_id）
 */
export function getGeneratorDictTypes(params: Recordable = {}) {
  return request.get("generator/dictTypes", { params });
}

/**
 * 预览生成目录
 * 传入表单当前参数，实时返回各文件的生成路径
 * @param params 表单参数
 */
export function previewPath(params: Recordable) {
  return request.get("generator/previewPath", { params });
}

/**
 * 删除字段
 * @param id
 */
export function deleteFiled(id: string) {
  return request.delete(`generator/deleteFiled/${id}`);
}
