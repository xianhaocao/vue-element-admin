/**
 * 菜单配置缓存工具类
 * 提供高效的权限计算缓存机制，避免每次渲染时重复计算菜单可见性
 */
class MenuCache {
  constructor() {
    // 缓存键的前缀，避免与其他缓存冲突
    this.cacheKeyPrefix = 'vue_admin_menu_cache_'
    // 缓存过期时间，默认为1小时（3600000毫秒）
    this.cacheExpireTime = 3600000
    // 内存中的缓存对象，提高访问速度
    this.memoryCache = new Map()
  }

  /**
   * 获取缓存键
   * @param {string} key 原始键名
   * @returns {string} 带前缀的缓存键
   */
  getCacheKey(key) {
    return `${this.cacheKeyPrefix}${key}`
  }

  /**
   * 检查缓存是否过期
   * @param {Object} cacheData 缓存数据对象
   * @returns {boolean} 是否过期
   */
  isCacheExpired(cacheData) {
    if (!cacheData || !cacheData.timestamp) {
      return true
    }
    const now = Date.now()
    return now - cacheData.timestamp > this.cacheExpireTime
  }

  /**
   * 从内存中获取缓存
   * @param {string} key 缓存键
   * @returns {Object|null} 缓存数据，如果缓存不存在或过期则返回null
   */
  getFromMemory(key) {
    const cacheData = this.memoryCache.get(key)
    if (!cacheData || this.isCacheExpired(cacheData)) {
      this.memoryCache.delete(key)
      return null
    }
    return cacheData.data
  }

  /**
   * 从localStorage获取缓存
   * @param {string} key 缓存键
   * @returns {Object|null} 缓存数据，如果缓存不存在或过期则返回null
   */
  getFromLocalStorage(key) {
    try {
      const cacheKey = this.getCacheKey(key)
      const cacheData = JSON.parse(localStorage.getItem(cacheKey))
      if (!cacheData || this.isCacheExpired(cacheData)) {
        localStorage.removeItem(cacheKey)
        return null
      }
      return cacheData.data
    } catch (error) {
      console.error('从localStorage获取菜单缓存失败:', error)
      return null
    }
  }

  /**
   * 将缓存保存到内存
   * @param {string} key 缓存键
   * @param {Object} data 缓存数据
   */
  saveToMemory(key, data) {
    this.memoryCache.set(key, {
      data: data,
      timestamp: Date.now()
    })
  }

  /**
   * 将缓存保存到localStorage
   * @param {string} key 缓存键
   * @param {Object} data 缓存数据
   */
  saveToLocalStorage(key, data) {
    try {
      const cacheKey = this.getCacheKey(key)
      const cacheData = {
        data: data,
        timestamp: Date.now()
      }
      localStorage.setItem(cacheKey, JSON.stringify(cacheData))
    } catch (error) {
      console.error('将菜单缓存保存到localStorage失败:', error)
    }
  }

  /**
   * 获取缓存
   * 先从内存中获取，内存中没有再从localStorage获取
   * @param {string} key 缓存键
   * @returns {Object|null} 缓存数据，如果缓存不存在或过期则返回null
   */
  get(key) {
    let data = this.getFromMemory(key)
    if (data !== null) {
      return data
    }

    data = this.getFromLocalStorage(key)
    if (data !== null) {
      // 将localStorage中的缓存同步到内存中
      this.saveToMemory(key, data)
      return data
    }

    return null
  }

  /**
   * 设置缓存
   * 同时保存到内存和localStorage
   * @param {string} key 缓存键
   * @param {Object} data 缓存数据
   */
  set(key, data) {
    this.saveToMemory(key, data)
    this.saveToLocalStorage(key, data)
  }

  /**
   * 删除缓存
   * 同时从内存和localStorage中删除
   * @param {string} key 缓存键
   */
  delete(key) {
    this.memoryCache.delete(key)
    try {
      const cacheKey = this.getCacheKey(key)
      localStorage.removeItem(cacheKey)
    } catch (error) {
      console.error('删除localStorage中的菜单缓存失败:', error)
    }
  }

  /**
   * 清空所有菜单缓存
   * 清除内存中的所有缓存和localStorage中所有以缓存键前缀开头的缓存
   */
  clear() {
    this.memoryCache.clear()
    try {
      const keysToDelete = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key.startsWith(this.cacheKeyPrefix)) {
          keysToDelete.push(key)
        }
      }
      keysToDelete.forEach(key => localStorage.removeItem(key))
    } catch (error) {
      console.error('清空菜单缓存失败:', error)
    }
  }

  /**
   * 获取用户角色对应的权限路由缓存
   * @param {string} roleId 角色ID
   * @param {Array} roles 角色列表
   * @returns {Array|null} 权限路由缓存，如果缓存不存在或过期则返回null
   */
  getRoleRoutes(roleId, roles) {
    const key = `role_routes_${roleId}_${JSON.stringify(roles.sort())}`
    return this.get(key)
  }

  /**
   * 设置用户角色对应的权限路由缓存
   * @param {string} roleId 角色ID
   * @param {Array} roles 角色列表
   * @param {Array} routes 权限路由
   */
  setRoleRoutes(roleId, roles, routes) {
    const key = `role_routes_${roleId}_${JSON.stringify(roles.sort())}`
    this.set(key, routes)
  }

  /**
   * 清除用户角色对应的权限路由缓存
   * @param {string} roleId 角色ID
   * @param {Array} roles 角色列表
   */
  clearRoleRoutes(roleId, roles) {
    const key = `role_routes_${roleId}_${JSON.stringify(roles.sort())}`
    this.delete(key)
  }

  /**
   * 获取菜单树缓存
   * @returns {Array|null} 菜单树缓存，如果缓存不存在或过期则返回null
   */
  getMenuTree() {
    const key = 'menu_tree'
    return this.get(key)
  }

  /**
   * 设置菜单树缓存
   * @param {Array} menuTree 菜单树
   */
  setMenuTree(menuTree) {
    const key = 'menu_tree'
    this.set(key, menuTree)
  }

  /**
   * 清除菜单树缓存
   */
  clearMenuTree() {
    const key = 'menu_tree'
    this.delete(key)
  }

  /**
   * 获取角色菜单权限缓存
   * @param {string} roleId 角色ID
   * @returns {Object|null} 角色菜单权限缓存，如果缓存不存在或过期则返回null
   */
  getRoleMenuPermission(roleId) {
    const key = `role_menu_permission_${roleId}`
    return this.get(key)
  }

  /**
   * 设置角色菜单权限缓存
   * @param {string} roleId 角色ID
   * @param {Object} permission 角色菜单权限
   */
  setRoleMenuPermission(roleId, permission) {
    const key = `role_menu_permission_${roleId}`
    this.set(key, permission)
  }

  /**
   * 清除角色菜单权限缓存
   * @param {string} roleId 角色ID
   */
  clearRoleMenuPermission(roleId) {
    const key = `role_menu_permission_${roleId}`
    this.delete(key)
  }

  /**
   * 清除所有与指定角色相关的缓存
   * @param {string} roleId 角色ID
   * @param {Array} roles 角色列表
   */
  clearRoleRelatedCache(roleId, roles) {
    this.clearRoleRoutes(roleId, roles)
    this.clearRoleMenuPermission(roleId)
  }

  /**
   * 设置缓存过期时间
   * @param {number} milliseconds 过期时间（毫秒）
   */
  setExpireTime(milliseconds) {
    if (typeof milliseconds === 'number' && milliseconds > 0) {
      this.cacheExpireTime = milliseconds
    }
  }

  /**
   * 获取当前缓存过期时间
   * @returns {number} 过期时间（毫秒）
   */
  getExpireTime() {
    return this.cacheExpireTime
  }
}

// 创建单例实例
const menuCache = new MenuCache()

export default menuCache