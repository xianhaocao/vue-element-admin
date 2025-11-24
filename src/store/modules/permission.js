import { constantRoutes } from '@/router'

/**
 * Use meta.role to determine if the current user has permission
 * @param roles
 * @param route
 */
function hasPermission(roles, route) {
  if (route.meta && route.meta.roles) {
    return roles.some(role => route.meta.roles.includes(role))
  } else {
    return true
  }
}

/**
 * Filter asynchronous routing tables by recursion
 * @param routes asyncRoutes
 * @param roles
 */
export function filterAsyncRoutes(routes, roles) {
  const res = []

  routes.forEach(route => {
    const tmp = { ...route }
    if (hasPermission(roles, tmp)) {
      if (tmp.children) {
        tmp.children = filterAsyncRoutes(tmp.children, roles)
      }
      res.push(tmp)
    }
  })

  return res
}

const state = {
  routes: [],
  addRoutes: []
}

const mutations = {
  SET_ROUTES: (state, routes) => {
    state.addRoutes = routes
    state.routes = constantRoutes.concat(routes)
  }
}

const actions = {
  generateRoutes({ commit, dispatch }, { roles, roleId }) {
    return new Promise(async resolve => {
      let accessedRoutes
      
      try {
        // 从后端获取动态菜单
        const menuPermission = await dispatch('menu/getRoleMenuPermission', roleId, { root: true })
        
        // 根据权限生成路由
        accessedRoutes = await dispatch('menu/generateRoutesByPermission', { 
          roleId, 
          roles, 
          menuPermissionIds: menuPermission.menuIds 
        }, { root: true })
        
        // 缓存路由
        await dispatch('menu/cacheRoleRoutes', { roleId, routes: accessedRoutes }, { root: true })
      } catch (error) {
        // 如果获取动态菜单失败，使用本地静态路由
        console.error('Failed to get dynamic menu, using static routes instead:', error)
        import('@/router').then(({ asyncRoutes }) => {
          if (roles.includes('admin')) {
            accessedRoutes = asyncRoutes || []
          } else {
            accessedRoutes = filterAsyncRoutes(asyncRoutes, roles)
          }
          commit('SET_ROUTES', accessedRoutes)
          resolve(accessedRoutes)
        })
        return
      }
      
      commit('SET_ROUTES', accessedRoutes)
      resolve(accessedRoutes)
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
