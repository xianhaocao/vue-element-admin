<template>
  <div class="app-container">
    <el-breadcrumb class="breadcrumb" separator="/">
      <el-breadcrumb-item :to="{ path: '/permission/role' }">
        <i class="el-icon-location"></i>
        <span>权限管理</span>
      </el-breadcrumb-item>
      <el-breadcrumb-item>
        <i class="el-icon-menu"></i>
        <span>菜单管理</span>
      </el-breadcrumb-item>
    </el-breadcrumb>

    <div class="menu-management-container">
      <!-- 操作按钮区 -->
      <div class="menu-actions">
        <el-button type="primary" icon="el-icon-plus" @click="showCreateMenuDialog">
          新增菜单
        </el-button>
        <el-button type="success" icon="el-icon-refresh" @click="loadMenuTree">
          刷新菜单
        </el-button>
      </div>

      <!-- 菜单树 -->
      <div class="menu-tree-container">
        <el-tree
          ref="menuTree"
          :data="menuTree"
          :props="treeProps"
          :expand-on-click-node="false"
          node-key="id"
          default-expand-all
          @node-click="handleNodeClick"
        >
          <template v-slot:default="{ node, data }">
            <span class="tree-node-label">
              <svg-icon v-if="data.meta && data.meta.icon" :icon-class="data.meta.icon" class="tree-node-icon"></svg-icon>
              <span>{{ data.meta.title || data.name }}</span>
            </span>
            <span class="tree-node-actions">
              <el-button
                size="mini"
                type="primary"
                icon="el-icon-edit"
                @click.stop="editMenu(data)"
              >
                编辑
              </el-button>
              <el-button
                size="mini"
                type="warning"
                icon="el-icon-plus"
                @click.stop="addSubMenu(data)"
              >
                子菜单
              </el-button>
              <el-button
                size="mini"
                type="danger"
                icon="el-icon-delete"
                @click.stop="deleteMenu(data)"
              >
                删除
              </el-button>
            </span>
          </template>
        </el-tree>
      </div>

      <!-- 菜单详情面板 -->
      <div class="menu-detail-container" v-if="selectedMenu">
        <div class="panel-header">
          <h3>{{ editingMenu.id ? '编辑菜单' : '新增菜单' }}</h3>
          <el-button type="danger" size="mini" @click="closeDetailPanel">
            <i class="el-icon-close"></i>
          </el-button>
        </div>

        <el-form
          ref="menuForm"
          :model="editingMenu"
          :rules="formRules"
          label-width="100px"
          class="menu-form"
        >
          <el-form-item label="菜单名称" prop="name">
            <el-input v-model="editingMenu.name" placeholder="请输入菜单名称" />
          </el-form-item>

          <el-form-item label="菜单路径" prop="path">
            <el-input v-model="editingMenu.path" placeholder="请输入菜单路径" />
          </el-form-item>

          <el-form-item label="组件路径" prop="component">
            <el-input v-model="editingMenu.component" placeholder="请输入组件路径" />
            <small class="form-hint">Layout组件直接输入Layout，其他组件输入相对路径，如：dashboard/index</small>
          </el-form-item>

          <el-form-item label="重定向">
            <el-input v-model="editingMenu.redirect" placeholder="请输入重定向路径" />
          </el-form-item>

          <el-form-item label="菜单标题" prop="meta.title">
            <el-input v-model="editingMenu.meta.title" placeholder="请输入菜单标题" />
          </el-form-item>

          <el-form-item label="菜单图标">
            <el-input v-model="editingMenu.meta.icon" placeholder="请输入菜单图标" />
            <small class="form-hint">支持el-icon-*或自定义SVG图标名称</small>
          </el-form-item>

          <el-form-item label="权限角色">
            <el-select
              v-model="editingMenu.meta.roles"
              multiple
              placeholder="请选择权限角色"
              class="role-select"
            >
              <el-option label="管理员" value="admin" />
              <el-option label="编辑" value="editor" />
              <el-option label="查看者" value="viewer" />
            </el-select>
          </el-form-item>

          <el-form-item label="配置项">
            <el-checkbox v-model="editingMenu.alwaysShow" label="始终显示根菜单" />
            <el-checkbox v-model="editingMenu.hidden" label="隐藏菜单" />
            <el-checkbox v-model="editingMenu.meta.noCache" label="不缓存页面" />
            <el-checkbox v-model="editingMenu.meta.affix" label="固定到标签页" />
          </el-form-item>

          <el-form-item label="激活菜单">
            <el-input v-model="editingMenu.meta.activeMenu" placeholder="请输入激活菜单路径" />
          </el-form-item>

          <el-form-item label="面包屑">
            <el-checkbox v-model="editingMenu.meta.breadcrumb" label="显示面包屑" />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="saveMenu" :loading="savingMenu">
              保存菜单
            </el-button>
            <el-button @click="resetForm">
              重置表单
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>

    <!-- 确认删除对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="删除菜单"
      width="30%"
      :before-close="handleCloseDeleteDialog"
    >
      <span>确定要删除菜单 "{{ deletingMenu.meta.title || deletingMenu.name }}" 及其所有子菜单吗？</span>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseDeleteDialog">取消</el-button>
        <el-button type="danger" @click="confirmDeleteMenu" :loading="deletingMenuLoading">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getMenuTree, createMenu, updateMenu, deleteMenu } from '@/api/menu'

export default {
  name: 'MenuManagement',
  data() {
    return {
      // 菜单树数据
      menuTree: [],
      // 选中的菜单
      selectedMenu: null,
      // 编辑中的菜单
      editingMenu: {},
      // 删除中的菜单
      deletingMenu: null,
      // 删除对话框显示状态
      deleteDialogVisible: false,
      // 保存菜单加载状态
      savingMenu: false,
      // 删除菜单加载状态
      deletingMenuLoading: false,
      // 表单验证规则
      formRules: {
        name: [
          { required: true, message: '请输入菜单名称', trigger: 'blur' }
        ],
        path: [
          { required: true, message: '请输入菜单路径', trigger: 'blur' }
        ],
        component: [
          { required: true, message: '请输入组件路径', trigger: 'blur' }
        ],
        'meta.title': [
          { required: true, message: '请输入菜单标题', trigger: 'blur' }
        ]
      },
      // 树结构配置
      treeProps: {
        children: 'children',
        label: 'name' // 实际在template中自定义了显示内容
      }
    }
  },
  mounted() {
    this.loadMenuTree()
  },
  methods: {
    // 加载菜单树
    loadMenuTree() {
      getMenuTree().then(response => {
        this.menuTree = response.data
      }).catch(error => {
        this.$message.error('加载菜单树失败：' + error.message)
      })
    },

    // 节点点击事件
    handleNodeClick(data) {
      this.selectedMenu = data
      this.editMenu(data)
    },

    // 显示新增菜单对话框
    showCreateMenuDialog() {
      this.selectedMenu = null
      this.resetForm()
      this.editingMenu.parentId = 0 // 默认添加到根节点
    },

    // 编辑菜单
    editMenu(menu) {
      this.editingMenu = JSON.parse(JSON.stringify(menu))
      // 确保meta对象存在
      if (!this.editingMenu.meta) {
        this.editingMenu.meta = {}
      }
      // 确保roles数组存在
      if (!this.editingMenu.meta.roles) {
        this.editingMenu.meta.roles = []
      }
    },

    // 添加子菜单
    addSubMenu(menu) {
      this.selectedMenu = menu
      this.resetForm()
      this.editingMenu.parentId = menu.id
    },

    // 删除菜单
    deleteMenu(menu) {
      this.deletingMenu = menu
      this.deleteDialogVisible = true
    },

    // 确认删除菜单
    confirmDeleteMenu() {
      this.deletingMenuLoading = true
      deleteMenu(this.deletingMenu.id).then(() => {
        this.$message.success('删除菜单成功')
        this.loadMenuTree()
        this.closeDeleteDialog()
      }).catch(error => {
        this.$message.error('删除菜单失败：' + error.message)
      }).finally(() => {
        this.deletingMenuLoading = false
      })
    },

    // 关闭删除对话框
    handleCloseDeleteDialog() {
      this.closeDeleteDialog()
    },

    closeDeleteDialog() {
      this.deleteDialogVisible = false
      this.deletingMenu = null
    },

    // 保存菜单
    saveMenu() {
      this.$refs.menuForm.validate(valid => {
        if (valid) {
          this.savingMenu = true
          
          // 处理菜单数据
          const menuData = {
            ...this.editingMenu,
            // 如果是Layout组件，特殊处理
            component: this.editingMenu.component === 'Layout' ? 'Layout' : this.editingMenu.component
          }
          
          // 移除不必要的字段
          delete menuData.children
          
          if (menuData.id) {
            // 更新菜单
            updateMenu(menuData.id, menuData).then(() => {
              this.$message.success('更新菜单成功')
              this.loadMenuTree()
              this.editMenu(menuData)
            }).catch(error => {
              this.$message.error('更新菜单失败：' + error.message)
            }).finally(() => {
              this.savingMenu = false
            })
          } else {
            // 创建菜单
            createMenu(menuData).then(() => {
              this.$message.success('创建菜单成功')
              this.loadMenuTree()
              this.showCreateMenuDialog()
            }).catch(error => {
              this.$message.error('创建菜单失败：' + error.message)
            }).finally(() => {
              this.savingMenu = false
            })
          }
        }
      })
    },

    // 重置表单
    resetForm() {
      this.editingMenu = {
        name: '',
        path: '',
        component: '',
        redirect: '',
        alwaysShow: false,
        hidden: false,
        meta: {
          title: '',
          icon: '',
          roles: [],
          noCache: false,
          affix: false,
          breadcrumb: true,
          activeMenu: ''
        }
      }
      
      if (this.$refs.menuForm) {
        this.$refs.menuForm.resetFields()
      }
    },

    // 关闭详情面板
    closeDetailPanel() {
      this.selectedMenu = null
      this.editingMenu = {}
    }
  }
}
</script>

<style lang="scss" scoped>
.menu-management-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 120px);
  padding: 20px;
  
  .menu-actions {
    margin-bottom: 20px;
    display: flex;
    gap: 10px;
  }
  
  .menu-main-container {
    display: flex;
    flex: 1;
    gap: 20px;
    overflow: hidden;
    
    .menu-tree-container {
      width: 400px;
      border: 1px solid #e6e6e6;
      border-radius: 4px;
      overflow-y: auto;
      padding: 10px;
      background-color: #fafafa;
      
      .tree-node-label {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .tree-node-icon {
        width: 18px;
        height: 18px;
      }
      
      .tree-node-actions {
        float: right;
      }
      
      .el-tree-node__content {
        padding-right: 0 !important;
      }
    }
    
    .menu-detail-container {
      flex: 1;
      border: 1px solid #e6e6e6;
      border-radius: 4px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      
      .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 15px;
        border-bottom: 1px solid #e6e6e6;
        background-color: #fafafa;
        
        h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }
      }
      
      .menu-form {
        padding: 20px;
        flex: 1;
        overflow-y: auto;
      }
    }
  }
}

.form-hint {
  display: block;
  margin-top: 5px;
  color: #999;
  font-size: 12px;
}

.role-select {
  width: 100%;
}

@media (max-width: 1024px) {
  .menu-management-container {
    .menu-main-container {
      flex-direction: column;
      
      .menu-tree-container {
        width: 100%;
        height: 300px;
      }
    }
  }
}
</style>