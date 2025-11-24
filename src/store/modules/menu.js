import { getMenuTree, getRoleMenuPermission } from '@/api/menu'
import menuCache from '@/utils/menuCache'

const state = {
  // 菜单树
  menuTree: [],
  // 角色菜单权限
  rolePermissions: {},
  // 缓存的权限路由
  cachedRoutes: {},
  // 菜单配置缓存
  menuConfigCache: null
}

const mutations = {
  SET_MENU_TREE: (state, menuTree) => {
    state.menuTree = menuTree
  },
  SET_ROLE_PERMISSIONS: (state, { roleId, permissions }) => {
    state.rolePermissions[roleId] = permissions
  },
  SET_CACHED_ROUTES: (state, { roleId, routes }) => {
    state.cachedRoutes[roleId] = routes
  },
  SET_MENU_CONFIG_CACHE: (state, config) => {
    state.menuConfigCache = config
  },
  CLEAR_MENU_CACHE: (state) => {
    state.menuTree = []
    state.rolePermissions = {}
    state.cachedRoutes = {}
    state.menuConfigCache = null
  }
}

const actions = {
  // 获取菜单树
  getMenuTree({ commit, state }) {
    return new Promise((resolve, reject) => {
      // 优先从内存缓存获取
      if (state.menuTree.length > 0) {
        resolve(state.menuTree)
        return
      }
      
      // 从本地缓存获取
      const cachedMenuTree = menuCache.getMenuTree()
      if (cachedMenuTree) {
        commit('SET_MENU_TREE', cachedMenuTree)
        resolve(cachedMenuTree)
        return
      }
      
      // 从API获取
      getMenuTree().then(response => {
        const { data } = response
        commit('SET_MENU_TREE', data)
        // 保存到本地缓存
        menuCache.setMenuTree(data)
        resolve(data)
      }).catch(error => {
        reject(error)
      })
    })
  },

  // 获取角色菜单权限
  getRoleMenuPermission({ commit, state }, roleId) {
    return new Promise((resolve, reject) => {
      // 优先从内存缓存获取
      if (state.rolePermissions[roleId]) {
        resolve(state.rolePermissions[roleId])
        return
      }
      
      // 从本地缓存获取
      const cachedPermission = menuCache.getRoleMenuPermission(roleId)
      if (cachedPermission) {
        commit('SET_ROLE_PERMISSIONS', { roleId, permissions: cachedPermission })
        resolve(cachedPermission)
        return
      }
      
      // 从API获取
      getRoleMenuPermission(roleId).then(response => {
        const { data } = response
        commit('SET_ROLE_PERMISSIONS', { roleId, permissions: data })
        // 保存到本地缓存
        menuCache.setRoleMenuPermission(roleId, data)
        resolve(data)
      }).catch(error => {
        reject(error)
      })
    })
  },

  // 缓存角色路由
  cacheRoleRoutes({ commit }, { roleId, roles, routes }) {
    commit('SET_CACHED_ROUTES', { roleId, routes })
    // 保存到本地缓存
    if (roleId && roles && routes) {
      menuCache.setRoleRoutes(roleId, roles, routes)
    }
  },

  // 获取缓存的角色路由
  getCachedRoleRoutes({ state }, roleId) {
    return state.cachedRoutes[roleId] || null
  },

  // 缓存菜单配置
  cacheMenuConfig({ commit }, config) {
    commit('SET_MENU_CONFIG_CACHE', config)
  },

  // 获取缓存的菜单配置
  getCachedMenuConfig({ state }) {
    return state.menuConfigCache
  },

  // 清除所有菜单缓存
  clearMenuCache({ commit }) {
    commit('CLEAR_MENU_CACHE')
    // 清除本地缓存
    menuCache.clear()
  },

  // 清除角色相关缓存
  clearRoleCache({ commit }, { roleId, roles }) {
    // 清除内存缓存
    commit('SET_ROLE_PERMISSIONS', { roleId, permissions: null })
    commit('SET_CACHED_ROUTES', { roleId, routes: null })
    // 清除本地缓存
    if (roleId) {
      menuCache.clearRoleRelatedCache(roleId, roles)
    }
  },

  // 清除菜单树缓存
  clearMenuTreeCache({ commit }) {
    commit('SET_MENU_TREE', [])
    // 清除本地缓存
    menuCache.clearMenuTree()
  },

  // 根据权限生成路由
  generateRoutesByPermission({ commit, state }, { roleId, roles, menuPermissionIds }) {
    return new Promise((resolve, reject) => {
      // 尝试从本地缓存获取
      const cachedRoutes = menuCache.getRoleRoutes(roleId, roles)
      if (cachedRoutes) {
        commit('SET_CACHED_ROUTES', { roleId, routes: cachedRoutes })
        resolve(cachedRoutes)
        return
      }
      
      // 尝试从内存缓存获取
      if (state.cachedRoutes[roleId]) {
        // 同步到本地缓存
        menuCache.setRoleRoutes(roleId, roles, state.cachedRoutes[roleId])
        resolve(state.cachedRoutes[roleId])
        return
      }
      
      const accessedRoutes = []
      
      // 递归筛选有权限的菜单
      function filterMenuTree(menuTree, parentPath = '') {
        menuTree.forEach(menu => {
          // 检查菜单是否有权限
          if (menuPermissionIds.includes(menu.id)) {
            const route = {
              id: menu.id,
              path: menu.path,
              component: menu.component === 'Layout' ? () => import('@/layout') : resolve => require.ensure([], (require) => resolve(require(`@/views/${menu.component}`)), 'views'),
              name: menu.name,
              redirect: menu.redirect || undefined,
              alwaysShow: menu.alwaysShow || undefined,
              hidden: menu.hidden || undefined,
              meta: menu.meta || {},
              children: []
            }
            
            // 处理子菜单
            if (menu.children && menu.children.length > 0) {
              route.children = filterMenuTree(menu.children, route.path)
            }
            
            accessedRoutes.push(route)
          }
        })
        return accessedRoutes
      }
      
      // 如果有菜单树缓存，直接使用
      if (state.menuTree.length > 0) {
        filterMenuTree(state.menuTree)
        // 缓存路由
        commit('SET_CACHED_ROUTES', { roleId, routes: accessedRoutes })
        menuCache.setRoleRoutes(roleId, roles, accessedRoutes)
        resolve(accessedRoutes)
      } else {
        // 否则从API获取菜单树
        getMenuTree().then(response => {
          const { data } = response
          commit('SET_MENU_TREE', data)
          filterMenuTree(data)
          // 缓存路由
          commit('SET_CACHED_ROUTES', { roleId, routes: accessedRoutes })
          menuCache.setRoleRoutes(roleId, roles, accessedRoutes)
          resolve(accessedRoutes)
        }).catch(() => {
          resolve(accessedRoutes)
        })
      }
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}