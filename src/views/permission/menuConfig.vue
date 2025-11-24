<template>
  <div class="app-container">
    <el-breadcrumb class="breadcrumb" separator="/">
      <el-breadcrumb-item :to="{ path: '/permission/role' }">
        <i class="el-icon-location"></i>
        <span>权限管理</span>
      </el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/permission/menu' }">
        <i class="el-icon-menu"></i>
        <span>菜单管理</span>
      </el-breadcrumb-item>
      <el-breadcrumb-item>
        <i class="el-icon-setting"></i>
        <span>菜单配置中心</span>
      </el-breadcrumb-item>
    </el-breadcrumb>

    <div class="menu-config-container">
      <!-- 配置选项卡 -->
      <el-tabs v-model="activeTab" type="border-card">
        <!-- 全局配置 -->
        <el-tab-pane label="全局配置" name="global">
          <el-form
            ref="globalForm"
            :model="globalConfig"
            label-width="120px"
            class="menu-form"
          >
            <el-form-item label="侧边栏宽度">
              <el-input-number
                v-model="globalConfig.sidebarWidth"
                :min="200"
                :max="400"
                :step="10"
                :precision="0"
                class="input-number"
              >
                <template slot="append">px</template>
              </el-input-number>
            </el-form-item>

            <el-form-item label="菜单主题">
              <el-select v-model="globalConfig.menuTheme" placeholder="请选择菜单主题">
                <el-option label="深色主题" value="dark" />
                <el-option label="浅色主题" value="light" />
              </el-select>
            </el-form-item>

            <el-form-item label="菜单动画">
              <el-select v-model="globalConfig.menuAnimation" placeholder="请选择菜单动画">
                <el-option label="无动画" value="none" />
                <el-option label="展开/收起" value="slide" />
                <el-option label="淡入淡出" value="fade" />
              </el-select>
            </el-form-item>

            <el-form-item label="默认展开菜单">
              <el-input
                v-model="globalConfig.defaultOpenPaths"
                placeholder="请输入默认展开的菜单路径，用逗号分隔"
              />
            </el-form-item>

            <el-form-item label="固定菜单">
              <el-checkbox v-model="globalConfig.fixedMenu" label="将侧边栏菜单固定在页面左侧" />
            </el-form-item>

            <el-form-item label="折叠菜单">
              <el-checkbox v-model="globalConfig.collapseMenu" label="默认折叠侧边栏菜单" />
            </el-form-item>

            <el-form-item label="自动隐藏">
              <el-checkbox v-model="globalConfig.autoHideMenu" label="当页面宽度小于1024px时自动隐藏菜单" />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="saveGlobalConfig" :loading="savingGlobalConfig">
                保存全局配置
              </el-button>
              <el-button @click="resetGlobalConfig">
                重置配置
              </el-button>
              <el-button @click="loadGlobalConfig">
                重新加载
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 图标管理 -->
        <el-tab-pane label="图标管理" name="icons">
          <div class="icon-management">
            <el-input
              v-model="iconSearchKey"
              placeholder="请输入图标名称搜索"
              prefix-icon="el-icon-search"
              class="icon-search-input"
            />

            <el-scrollbar class="icon-list-container">
              <div class="icon-list">
                <div
                  v-for="icon in filteredIcons"
                  :key="icon"
                  class="icon-item"
                  @click="selectIcon(icon)"
                  :class="{ 'icon-item-selected': selectedIcon === icon }"
                >
                  <svg-icon :icon-class="icon" class="icon-preview" />
                  <span class="icon-name">{{ icon }}</span>
                </div>
              </div>
            </el-scrollbar>

            <div class="icon-detail" v-if="selectedIcon">
              <h3>图标详情</h3>
              <div class="icon-preview-large">
                <svg-icon :icon-class="selectedIcon" />
              </div>
              <div class="icon-info">
                <p><strong>图标名称:</strong> {{ selectedIcon }}</p>
                <p><strong>使用方式:</strong> <code>&lt;svg-icon icon-class="{{ selectedIcon }}" /&gt;</code></p>
              </div>
              <el-button type="primary" @click="copyIconName(selectedIcon)">
                复制图标名称
              </el-button>
            </div>
          </div>
        </el-tab-pane>

        <!-- 徽章配置 -->
        <el-tab-pane label="徽章配置" name="badges">
          <div class="badge-management">
            <el-table
              :data="badgeList"
              border
              style="width: 100%"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="menuId" label="菜单ID" width="100" />
              <el-table-column prop="menuName" label="菜单名称" min-width="150" />
              <el-table-column prop="badgeType" label="徽章类型" width="120">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.badgeType === 'dot' ? 'success' : 'danger'">
                    {{ scope.row.badgeType === 'dot' ? '红点' : '数字' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="badgeValue" label="徽章值" width="100" />
              <el-table-column prop="visible" label="可见" width="80">
                <template slot-scope="scope">
                  <el-switch v-model="scope.row.visible" active-color="#13ce66" inactive-color="#ff4949" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
                <template slot-scope="scope">
                  <el-button size="mini" @click="editBadge(scope.row)">
                    编辑
                  </el-button>
                  <el-button size="mini" type="danger" @click="deleteBadge(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="badge-actions">
              <el-button type="primary" icon="el-icon-plus" @click="showCreateBadgeDialog">
                新增徽章
              </el-button>
              <el-button type="success" icon="el-icon-refresh" @click="loadBadgeList">
                刷新列表
              </el-button>
            </div>
          </div>
        </el-tab-pane>

        <!-- 外链配置 -->
        <el-tab-pane label="外链配置" name="externalLinks">
          <div class="external-link-management">
            <el-table
              :data="externalLinkList"
              border
              style="width: 100%"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="menuId" label="菜单ID" width="100" />
              <el-table-column prop="menuName" label="菜单名称" min-width="150" />
              <el-table-column prop="externalLink" label="外链地址" min-width="200" show-overflow-tooltip />
              <el-table-column prop="target" label="打开方式" width="120">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.target === '_blank' ? 'success' : 'warning'">
                    {{ scope.row.target === '_blank' ? '新窗口' : '当前窗口' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="visible" label="可见" width="80">
                <template slot-scope="scope">
                  <el-switch v-model="scope.row.visible" active-color="#13ce66" inactive-color="#ff4949" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
                <template slot-scope="scope">
                  <el-button size="mini" @click="editExternalLink(scope.row)">
                    编辑
                  </el-button>
                  <el-button size="mini" type="danger" @click="deleteExternalLink(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="external-link-actions">
              <el-button type="primary" icon="el-icon-plus" @click="showCreateExternalLinkDialog">
                新增外链
              </el-button>
              <el-button type="success" icon="el-icon-refresh" @click="loadExternalLinkList">
                刷新列表
              </el-button>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 徽章编辑对话框 -->
    <el-dialog
      v-model="badgeDialogVisible"
      :title="editingBadge.id ? '编辑徽章' : '新增徽章'"
      width="40%"
      :before-close="handleCloseBadgeDialog"
    >
      <el-form
        ref="badgeForm"
        :model="editingBadge"
        :rules="badgeFormRules"
        label-width="100px"
      >
        <el-form-item label="菜单ID" prop="menuId">
          <el-input v-model="editingBadge.menuId" placeholder="请输入菜单ID" />
        </el-form-item>

        <el-form-item label="徽章类型" prop="badgeType">
          <el-select v-model="editingBadge.badgeType" placeholder="请选择徽章类型">
            <el-option label="红点" value="dot" />
            <el-option label="数字" value="number" />
          </el-select>
        </el-form-item>

        <el-form-item
          label="徽章值"
          prop="badgeValue"
          v-if="editingBadge.badgeType === 'number'"
        >
          <el-input-number
            v-model="editingBadge.badgeValue"
            :min="0"
            :max="99"
            :step="1"
            :precision="0"
            class="input-number"
          />
        </el-form-item>

        <el-form-item label="可见">
          <el-switch v-model="editingBadge.visible" active-color="#13ce66" inactive-color="#ff4949" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseBadgeDialog">取消</el-button>
        <el-button type="primary" @click="saveBadge" :loading="savingBadge">保存</el-button>
      </span>
    </el-dialog>

    <!-- 外链编辑对话框 -->
    <el-dialog
      v-model="externalLinkDialogVisible"
      :title="editingExternalLink.id ? '编辑外链' : '新增外链'"
      width="40%"
      :before-close="handleCloseExternalLinkDialog"
    >
      <el-form
        ref="externalLinkForm"
        :model="editingExternalLink"
        :rules="externalLinkFormRules"
        label-width="100px"
      >
        <el-form-item label="菜单ID" prop="menuId">
          <el-input v-model="editingExternalLink.menuId" placeholder="请输入菜单ID" />
        </el-form-item>

        <el-form-item label="外链地址" prop="externalLink">
          <el-input v-model="editingExternalLink.externalLink" placeholder="请输入外链地址" />
        </el-form-item>

        <el-form-item label="打开方式" prop="target">
          <el-select v-model="editingExternalLink.target" placeholder="请选择打开方式">
            <el-option label="新窗口" value="_blank" />
            <el-option label="当前窗口" value="_self" />
          </el-select>
        </el-form-item>

        <el-form-item label="可见">
          <el-switch v-model="editingExternalLink.visible" active-color="#13ce66" inactive-color="#ff4949" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseExternalLinkDialog">取消</el-button>
        <el-button type="primary" @click="saveExternalLink" :loading="savingExternalLink">保存</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
// 引入所有图标
import elementIcons from '@/components/SvgIcon/index.vue'

export default {
  name: 'MenuConfig',
  data() {
    return {
      // 激活的选项卡
      activeTab: 'global',
      // 全局配置
      globalConfig: {
        sidebarWidth: 200,
        menuTheme: 'dark',
        menuAnimation: 'slide',
        defaultOpenPaths: '',
        fixedMenu: false,
        collapseMenu: false,
        autoHideMenu: true
      },
      // 保存全局配置加载状态
      savingGlobalConfig: false,
      // 图标搜索关键字
      iconSearchKey: '',
      // 选中的图标
      selectedIcon: '',
      // 徽章列表
      badgeList: [],
      // 编辑中的徽章
      editingBadge: {},
      // 徽章对话框显示状态
      badgeDialogVisible: false,
      // 保存徽章加载状态
      savingBadge: false,
      // 徽章表单验证规则
      badgeFormRules: {
        menuId: [
          { required: true, message: '请输入菜单ID', trigger: 'blur' },
          { type: 'number', message: '菜单ID必须是数字', trigger: 'blur' }
        ],
        badgeType: [
          { required: true, message: '请选择徽章类型', trigger: 'change' }
        ],
        badgeValue: [
          { required: true, message: '请输入徽章值', trigger: 'blur', type: 'number' },
          { min: 0, max: 99, message: '徽章值必须在0-99之间', trigger: 'blur', type: 'number' }
        ]
      },
      // 外链列表
      externalLinkList: [],
      // 编辑中的外链
      editingExternalLink: {},
      // 外链对话框显示状态
      externalLinkDialogVisible: false,
      // 保存外链加载状态
      savingExternalLink: false,
      // 外链表单验证规则
      externalLinkFormRules: {
        menuId: [
          { required: true, message: '请输入菜单ID', trigger: 'blur' },
          { type: 'number', message: '菜单ID必须是数字', trigger: 'blur' }
        ],
        externalLink: [
          { required: true, message: '请输入外链地址', trigger: 'blur' },
          { type: 'url', message: '请输入有效的URL地址', trigger: 'blur' }
        ],
        target: [
          { required: true, message: '请选择打开方式', trigger: 'change' }
        ]
      }
    }
  },
  computed: {
    // 所有图标列表
    allIcons() {
      return Object.keys(elementIcons)
    },
    // 过滤后的图标列表
    filteredIcons() {
      if (!this.iconSearchKey) {
        return this.allIcons
      }
      return this.allIcons.filter(icon => icon.toLowerCase().includes(this.iconSearchKey.toLowerCase()))
    }
  },
  mounted() {
    this.loadGlobalConfig()
    this.loadBadgeList()
    this.loadExternalLinkList()
  },
  methods: {
    // 加载全局配置
    loadGlobalConfig() {
      // 从localStorage加载全局配置
      const savedConfig = localStorage.getItem('menu_global_config')
      if (savedConfig) {
        this.globalConfig = JSON.parse(savedConfig)
      } else {
        // 使用默认配置
        this.resetGlobalConfig()
      }
    },

    // 保存全局配置
    saveGlobalConfig() {
      this.savingGlobalConfig = true
      
      // 保存到localStorage
      localStorage.setItem('menu_global_config', JSON.stringify(this.globalConfig))
      
      // 保存到Vuex缓存
      this.$store.dispatch('menu/cacheMenuConfig', this.globalConfig)
      
      // 模拟API请求
      setTimeout(() => {
        this.$message.success('全局配置保存成功')
        this.savingGlobalConfig = false
      }, 500)
    },

    // 重置全局配置
    resetGlobalConfig() {
      this.globalConfig = {
        sidebarWidth: 200,
        menuTheme: 'dark',
        menuAnimation: 'slide',
        defaultOpenPaths: '',
        fixedMenu: false,
        collapseMenu: false,
        autoHideMenu: true
      }
      
      if (this.$refs.globalForm) {
        this.$refs.globalForm.resetFields()
      }
    },

    // 选择图标
    selectIcon(icon) {
      this.selectedIcon = icon
    },

    // 复制图标名称
    copyIconName(icon) {
      // 使用 navigator.clipboard API 复制文本
      if (navigator.clipboard) {
        navigator.clipboard.writeText(icon).then(() => {
          this.$message.success('图标名称已复制到剪贴板')
        }).catch(() => {
          // 降级方案：使用传统的复制方法
          this.copyTextFallback(icon)
        })
      } else {
        // 降级方案：使用传统的复制方法
        this.copyTextFallback(icon)
      }
    },

    // 复制文本的降级方案
    copyTextFallback(text) {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = 0
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      this.$message.success('图标名称已复制到剪贴板')
    },

    // 加载徽章列表
    loadBadgeList() {
      // 从localStorage加载徽章列表
      const savedBadges = localStorage.getItem('menu_badges')
      if (savedBadges) {
        this.badgeList = JSON.parse(savedBadges)
      } else {
        // 使用默认数据
        this.badgeList = [
          { id: 1, menuId: 3, menuName: '表单', badgeType: 'dot', badgeValue: null, visible: true },
          { id: 2, menuId: 4, menuName: '列表', badgeType: 'number', badgeValue: 5, visible: true },
          { id: 3, menuId: 10, menuName: '消息', badgeType: 'number', badgeValue: 12, visible: false }
        ]
        localStorage.setItem('menu_badges', JSON.stringify(this.badgeList))
      }
    },

    // 显示新增徽章对话框
    showCreateBadgeDialog() {
      this.editingBadge = {
        id: null,
        menuId: '',
        menuName: '',
        badgeType: 'dot',
        badgeValue: null,
        visible: true
      }
      this.badgeDialogVisible = true
    },

    // 编辑徽章
    editBadge(badge) {
      this.editingBadge = JSON.parse(JSON.stringify(badge))
      this.badgeDialogVisible = true
    },

    // 删除徽章
    deleteBadge(badge) {
      this.$confirm(`确定要删除菜单 "${badge.menuName}" 的徽章吗？`, '删除确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const index = this.badgeList.indexOf(badge)
        if (index !== -1) {
          this.badgeList.splice(index, 1)
          // 保存到localStorage
          localStorage.setItem('menu_badges', JSON.stringify(this.badgeList))
          this.$message.success('删除徽章成功')
        }
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },

    // 保存徽章
    saveBadge() {
      this.$refs.badgeForm.validate(valid => {
        if (valid) {
          this.savingBadge = true
          
          if (this.editingBadge.id) {
            // 更新徽章
            const index = this.badgeList.findIndex(badge => badge.id === this.editingBadge.id)
            if (index !== -1) {
              // 如果菜单ID改变，更新菜单名称
              if (this.badgeList[index].menuId !== this.editingBadge.menuId) {
                // 这里应该从菜单树中获取菜单名称
                this.editingBadge.menuName = `菜单${this.editingBadge.menuId}`
              }
              this.badgeList[index] = this.editingBadge
            }
          } else {
            // 新增徽章
            this.editingBadge.id = Date.now()
            // 这里应该从菜单树中获取菜单名称
            this.editingBadge.menuName = `菜单${this.editingBadge.menuId}`
            this.badgeList.push(this.editingBadge)
          }
          
          // 保存到localStorage
          localStorage.setItem('menu_badges', JSON.stringify(this.badgeList))
          
          // 模拟API请求
          setTimeout(() => {
            this.$message.success('徽章保存成功')
            this.badgeDialogVisible = false
            this.savingBadge = false
          }, 500)
        }
      })
    },

    // 关闭徽章对话框
    handleCloseBadgeDialog() {
      this.badgeDialogVisible = false
      this.$refs.badgeForm.resetFields()
    },

    // 加载外链列表
    loadExternalLinkList() {
      // 从localStorage加载外链列表
      const savedLinks = localStorage.getItem('menu_external_links')
      if (savedLinks) {
        this.externalLinkList = JSON.parse(savedLinks)
      } else {
        // 使用默认数据
        this.externalLinkList = [
          { id: 1, menuId: 8, menuName: 'GitHub', externalLink: 'https://github.com', target: '_blank', visible: true },
          { id: 2, menuId: 9, menuName: '文档', externalLink: 'https://element.eleme.cn', target: '_blank', visible: true }
        ]
        localStorage.setItem('menu_external_links', JSON.stringify(this.externalLinkList))
      }
    },

    // 显示新增外链对话框
    showCreateExternalLinkDialog() {
      this.editingExternalLink = {
        id: null,
        menuId: '',
        menuName: '',
        externalLink: '',
        target: '_blank',
        visible: true
      }
      this.externalLinkDialogVisible = true
    },

    // 编辑外链
    editExternalLink(link) {
      this.editingExternalLink = JSON.parse(JSON.stringify(link))
      this.externalLinkDialogVisible = true
    },

    // 删除外链
    deleteExternalLink(link) {
      this.$confirm(`确定要删除菜单 "${link.menuName}" 的外链吗？`, '删除确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const index = this.externalLinkList.indexOf(link)
        if (index !== -1) {
          this.externalLinkList.splice(index, 1)
          // 保存到localStorage
          localStorage.setItem('menu_external_links', JSON.stringify(this.externalLinkList))
          this.$message.success('删除外链成功')
        }
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },

    // 保存外链
    saveExternalLink() {
      this.$refs.externalLinkForm.validate(valid => {
        if (valid) {
          this.savingExternalLink = true
          
          if (this.editingExternalLink.id) {
            // 更新外链
            const index = this.externalLinkList.findIndex(link => link.id === this.editingExternalLink.id)
            if (index !== -1) {
              // 如果菜单ID改变，更新菜单名称
              if (this.externalLinkList[index].menuId !== this.editingExternalLink.menuId) {
                // 这里应该从菜单树中获取菜单名称
                this.editingExternalLink.menuName = `菜单${this.editingExternalLink.menuId}`
              }
              this.externalLinkList[index] = this.editingExternalLink
            }
          } else {
            // 新增外链
            this.editingExternalLink.id = Date.now()
            // 这里应该从菜单树中获取菜单名称
            this.editingExternalLink.menuName = `菜单${this.editingExternalLink.menuId}`
            this.externalLinkList.push(this.editingExternalLink)
          }
          
          // 保存到localStorage
          localStorage.setItem('menu_external_links', JSON.stringify(this.externalLinkList))
          
          // 模拟API请求
          setTimeout(() => {
            this.$message.success('外链保存成功')
            this.externalLinkDialogVisible = false
            this.savingExternalLink = false
          }, 500)
        }
      })
    },

    // 关闭外链对话框
    handleCloseExternalLinkDialog() {
      this.externalLinkDialogVisible = false
      this.$refs.externalLinkForm.resetFields()
    }
  }
}
</script>

<style lang="scss" scoped>
.menu-config-container {
  padding: 20px;
}

.menu-form {
  max-width: 800px;
  margin: 0 auto;
}

.input-number {
  width: 200px;
}

.icon-management {
  display: flex;
  flex-direction: column;
  height: 600px;
  
  .icon-search-input {
    width: 300px;
    margin-bottom: 20px;
  }
  
  .icon-list-container {
    flex: 1;
    overflow: hidden;
    border: 1px solid #e6e6e6;
    border-radius: 4px;
    
    .icon-list {
      display: flex;
      flex-wrap: wrap;
      padding: 10px;
      gap: 15px;
      
      .icon-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100px;
        height: 80px;
        padding: 10px;
        border: 1px solid #e6e6e6;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.3s;
        background-color: #ffffff;
        
        &:hover {
          border-color: #409eff;
          background-color: #f5f7fa;
        }
        
        &.icon-item-selected {
          border-color: #409eff;
          background-color: #f0f9eb;
          color: #409eff;
        }
        
        .icon-preview {
          width: 30px;
          height: 30px;
          margin-bottom: 5px;
        }
        
        .icon-name {
          font-size: 12px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          width: 100%;
          text-align: center;
        }
      }
    }
  }
  
  .icon-detail {
    margin-top: 20px;
    padding: 20px;
    border: 1px solid #e6e6e6;
    border-radius: 4px;
    text-align: center;
    
    h3 {
      margin-bottom: 20px;
    }
    
    .icon-preview-large {
      font-size: 50px;
      margin-bottom: 20px;
      color: #409eff;
    }
    
    .icon-info {
      margin-bottom: 20px;
      text-align: left;
      
      p {
        margin-bottom: 10px;
      }
      
      code {
        background-color: #f5f7fa;
        padding: 2px 4px;
        border-radius: 4px;
        font-size: 14px;
      }
    }
  }
}

.badge-management,
.external-link-management {
  .el-table {
    margin-bottom: 20px;
  }
  
  .badge-actions,
  .external-link-actions {
    display: flex;
    gap: 10px;
  }
}
</style>