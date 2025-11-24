const Mock = require('mockjs')
const { param2Obj } = require('./utils')

// 模拟菜单数据
const menuList = [
  {
    id: 1,
    parentId: 0,
    name: 'Dashboard',
    path: '/dashboard',
    component: 'Layout',
    redirect: '/dashboard/index',
    meta: {
      title: 'Dashboard',
      icon: 'dashboard',
      affix: true,
      roles: ['admin', 'editor', 'viewer']
    },
    children: [
      {
        id: 11,
        parentId: 1,
        name: 'DashboardIndex',
        path: 'index',
        component: 'dashboard/index',
        meta: {
          title: 'Dashboard',
          icon: 'dashboard',
          roles: ['admin', 'editor', 'viewer']
        }
      }
    ]
  },
  {
    id: 2,
    parentId: 0,
    name: 'Permission',
    path: '/permission',
    component: 'Layout',
    redirect: '/permission/page',
    alwaysShow: true,
    meta: {
      title: 'Permission',
      icon: 'lock',
      roles: ['admin', 'editor']
    },
    children: [
      {
        id: 21,
        parentId: 2,
        name: 'PagePermission',
        path: 'page',
        component: 'permission/page',
        meta: {
          title: 'Page Permission',
          roles: ['admin']
        }
      },
      {
        id: 22,
        parentId: 2,
        name: 'RolePermission',
        path: 'role',
        component: 'permission/role',
        meta: {
          title: 'Role Permission',
          roles: ['admin']
        }
      },
      {
        id: 23,
        parentId: 2,
        name: 'MenuManage',
        path: 'menu',
        component: 'permission/menu',
        meta: {
          title: 'Menu Management',
          icon: 'tree',
          roles: ['admin']
        }
      }
    ]
  },
  {
    id: 3,
    parentId: 0,
    name: 'Icons',
    path: '/icon',
    component: 'Layout',
    children: [
      {
        id: 31,
        parentId: 3,
        name: 'IconsIndex',
        path: 'index',
        component: 'icons/index',
        meta: {
          title: 'Icons',
          icon: 'icon',
          noCache: true,
          roles: ['admin', 'editor', 'viewer']
        }
      }
    ]
  },
  {
    id: 4,
    parentId: 0,
    name: 'Components',
    path: '/components',
    component: 'Layout',
    redirect: 'noRedirect',
    meta: {
      title: 'Components',
      icon: 'component',
      roles: ['admin', 'editor']
    },
    children: [
      {
        id: 41,
        parentId: 4,
        name: 'Markdown',
        path: 'markdown',
        component: 'components-demo/markdown',
        meta: {
          title: 'Markdown',
          roles: ['admin', 'editor']
        }
      },
      {
        id: 42,
        parentId: 4,
        name: 'JsonEditor',
        path: 'json-editor',
        component: 'components-demo/json-editor',
        meta: {
          title: 'JSON Editor',
          roles: ['admin', 'editor']
        }
      },
      {
        id: 43,
        parentId: 4,
        name: 'DragSelect',
        path: 'drag-select',
        component: 'components-demo/drag-select',
        meta: {
          title: 'Drag Select',
          roles: ['admin', 'editor']
        }
      }
    ]
  },
  {
    id: 5,
    parentId: 0,
    name: 'Charts',
    path: '/charts',
    component: 'Layout',
    redirect: '/charts/index',
    meta: {
      title: 'Charts',
      icon: 'chart',
      roles: ['admin', 'editor']
    },
    children: [
      {
        id: 51,
        parentId: 5,
        name: 'ChartsIndex',
        path: 'index',
        component: 'charts/index',
        meta: {
          title: 'Charts',
          roles: ['admin', 'editor']
        }
      }
    ]
  },
  {
    id: 6,
    parentId: 0,
    name: 'Nested',
    path: '/nested',
    component: 'Layout',
    redirect: '/nested/menu1',
    meta: {
      title: 'Nested Routes',
      icon: 'nested',
      roles: ['admin', 'editor']
    },
    children: [
      {
        id: 61,
        parentId: 6,
        name: 'Menu1',
        path: 'menu1',
        component: 'nested/menu1/index',
        meta: {
          title: 'Menu 1',
          roles: ['admin', 'editor']
        },
        children: [
          {
            id: 611,
            parentId: 61,
            name: 'Menu1-1',
            path: 'menu1-1',
            component: 'nested/menu1/menu1-1',
            meta: {
              title: 'Menu 1-1',
              roles: ['admin', 'editor']
            }
          },
          {
            id: 612,
            parentId: 61,
            name: 'Menu1-2',
            path: 'menu1-2',
            component: 'nested/menu1/menu1-2',
            meta: {
              title: 'Menu 1-2',
              roles: ['admin', 'editor']
            },
            children: [
              {
                id: 6121,
                parentId: 612,
                name: 'Menu1-2-1',
                path: 'menu1-2-1',
                component: 'nested/menu1/menu1-2/menu1-2-1',
                meta: {
                  title: 'Menu 1-2-1',
                  roles: ['admin', 'editor']
                }
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 7,
    parentId: 0,
    name: 'Table',
    path: '/table',
    component: 'Layout',
    redirect: '/table/dynamic-table',
    meta: {
      title: 'Table',
      icon: 'table',
      roles: ['admin', 'editor']
    },
    children: [
      {
        id: 71,
        parentId: 7,
        name: 'DynamicTable',
        path: 'dynamic-table',
        component: 'table/dynamic-table/index',
        meta: {
          title: 'Dynamic Table',
          roles: ['admin', 'editor']
        }
      },
      {
        id: 72,
        parentId: 7,
        name: 'DragTable',
        path: 'drag-table',
        component: 'table/drag-table',
        meta: {
          title: 'Drag Table',
          roles: ['admin', 'editor']
        }
      }
    ]
  },
  {
    id: 8,
    parentId: 0,
    name: 'ExternalLink',
    path: 'https://github.com/PanJiaChen/vue-element-admin',
    component: 'Layout',
    meta: {
      title: 'External Link',
      icon: 'link',
      roles: ['admin', 'editor', 'viewer']
    }
  },
  {
    id: 9,
    parentId: 0,
    name: 'Example',
    path: '/example',
    component: 'Layout',
    redirect: '/example/list',
    meta: {
      title: 'Example',
      icon: 'el-icon-s-help',
      roles: ['admin', 'editor']
    },
    children: [
      {
        id: 91,
        parentId: 9,
        name: 'CreateArticle',
        path: 'create',
        component: 'example/create',
        meta: {
          title: 'Create Article',
          icon: 'edit',
          roles: ['admin', 'editor']
        }
      },
      {
        id: 92,
        parentId: 9,
        name: 'EditArticle',
        path: 'edit/:id(\\d+)',
        component: 'example/edit',
        meta: {
          title: 'Edit Article',
          noCache: true,
          activeMenu: '/example/list',
          roles: ['admin', 'editor']
        },
        hidden: true
      },
      {
        id: 93,
        parentId: 9,
        name: 'ArticleList',
        path: 'list',
        component: 'example/list',
        meta: {
          title: 'Article List',
          icon: 'list',
          roles: ['admin', 'editor']
        }
      }
    ]
  }
]

// 角色菜单权限映射
const roleMenuPermissions = {
  'admin': [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 21, 22, 23, 31, 41, 42, 43, 51, 61, 611, 612, 6121, 71, 72, 91, 92, 93],
  'editor': [1, 3, 4, 5, 6, 7, 8, 9, 11, 31, 41, 42, 43, 51, 61, 611, 612, 6121, 71, 72, 91, 92, 93],
  'viewer': [1, 3, 8, 11, 31]
}

// 递归构建菜单树
function buildMenuTree(menuList, parentId = 0) {
  const tree = []
  menuList.forEach(menu => {
    if (menu.parentId === parentId) {
      const children = buildMenuTree(menuList, menu.id)
      if (children.length > 0) {
        menu.children = children
      }
      tree.push(menu)
    }
  })
  return tree
}

// 模拟API接口
Mock.mock(/\/menu\/list/, 'get', () => {
  return {
    code: 20000,
    data: menuList
  }
})

Mock.mock(/\/menu\/tree/, 'get', () => {
  return {
    code: 20000,
    data: buildMenuTree(menuList)
  }
})

Mock.mock(/\/menu\/detail\/(\\d+)/, 'get', (config) => {
  const { id } = param2Obj(config.url)
  const menu = menuList.find(item => item.id === parseInt(id))
  return {
    code: 20000,
    data: menu
  }
})

Mock.mock(/\/menu\/create/, 'post', (config) => {
  const newMenu = JSON.parse(config.body)
  const maxId = Math.max(...menuList.map(item => item.id))
  newMenu.id = maxId + 1
  menuList.push(newMenu)
  return {
    code: 20000,
    data: newMenu
  }
})

Mock.mock(/\/menu\/update\/(\\d+)/, 'put', (config) => {
  const { id } = param2Obj(config.url)
  const updateMenu = JSON.parse(config.body)
  const index = menuList.findIndex(item => item.id === parseInt(id))
  if (index !== -1) {
    menuList[index] = { ...menuList[index], ...updateMenu }
    return {
      code: 20000,
      data: menuList[index]
    }
  }
  return {
    code: 50000,
    message: 'Menu not found'
  }
})

Mock.mock(/\/menu\/delete\/(\\d+)/, 'delete', (config) => {
  const { id } = param2Obj(config.url)
  const index = menuList.findIndex(item => item.id === parseInt(id))
  if (index !== -1) {
    menuList.splice(index, 1)
    // 删除子菜单
    const deleteChildMenus = (parentId) => {
      const childIndexes = menuList.reduce((acc, item, idx) => {
        if (item.parentId === parentId) {
          acc.push(idx)
          deleteChildMenus(item.id)
        }
        return acc
      }, [])
      // 倒序删除，避免索引混乱
      childIndexes.sort((a, b) => b - a).forEach(idx => menuList.splice(idx, 1))
    }
    deleteChildMenus(parseInt(id))
    return {
      code: 20000,
      message: 'Menu deleted successfully'
    }
  }
  return {
    code: 50000,
    message: 'Menu not found'
  }
})

Mock.mock(/\/menu\/role-permission\/(\\d+)/, 'get', (config) => {
  const { id } = param2Obj(config.url)
  // 这里简化处理，直接返回role对应的菜单权限
  const role = ['admin', 'editor', 'viewer'][parseInt(id) - 1] || 'viewer'
  return {
    code: 20000,
    data: roleMenuPermissions[role] || []
  }
})

Mock.mock(/\/menu\/assign-permission/, 'post', (config) => {
  const { roleId, menuIds } = JSON.parse(config.body)
  const role = ['admin', 'editor', 'viewer'][roleId - 1] || 'viewer'
  roleMenuPermissions[role] = menuIds
  return {
    code: 20000,
    message: 'Permission assigned successfully'
  }
})