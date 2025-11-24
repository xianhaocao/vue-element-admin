import request from '@/utils/request'

// 获取菜单列表
export function getMenuList() {
  return request({
    url: '/menu/list',
    method: 'get'
  })
}

// 获取菜单详情
export function getMenuDetail(id) {
  return request({
    url: `/menu/detail/${id}`,
    method: 'get'
  })
}

// 创建菜单
export function createMenu(data) {
  return request({
    url: '/menu/create',
    method: 'post',
    data
  })
}

// 更新菜单
export function updateMenu(id, data) {
  return request({
    url: `/menu/update/${id}`,
    method: 'put',
    data
  })
}

// 删除菜单
export function deleteMenu(id) {
  return request({
    url: `/menu/delete/${id}`,
    method: 'delete'
  })
}

// 获取菜单权限树
export function getMenuTree() {
  return request({
    url: '/menu/tree',
    method: 'get'
  })
}

// 分配菜单权限
export function assignMenuPermission(roleId, menuIds) {
  return request({
    url: `/menu/assign-permission`,
    method: 'post',
    data: { roleId, menuIds }
  })
}

// 获取角色菜单权限
export function getRoleMenuPermission(roleId) {
  return request({
    url: `/menu/role-permission/${roleId}`,
    method: 'get'
  })
}