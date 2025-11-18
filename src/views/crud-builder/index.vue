<template>
  <div class="crud-builder-container">
    <el-card class="header-card">
      <h2>拖拽式 CRUD 构建器</h2>
      <p>通过可视化界面生成表单、表格、接口配置</p>
    </el-card>

    <div class="main-content">
      <!-- 左侧组件库 -->
      <el-card class="component-library">
        <div slot="header" class="clearfix">
          <span>组件库</span>
        </div>
        <div class="component-list">
          <div
            v-for="component in components"
            :key="component.type"
            class="component-item"
            draggable="true"
            @dragstart="handleDragStart($event, component)"
          >
            <span class="component-icon">{{ component.icon }}</span>
            <span class="component-name">{{ component.name }}</span>
          </div>
        </div>
      </el-card>

      <!-- 中间配置区 -->
      <div class="config-area">
        <!-- 表单配置 -->
        <el-card class="config-card">
          <div slot="header" class="clearfix">
            <span>表单配置</span>
            <el-button type="primary" size="small" @click="addFormField">添加字段</el-button>
          </div>
          <div class="form-fields" @drop="handleDrop($event, 'form')" @dragover.prevent>
            <div
              v-for="(field, index) in formFields"
              :key="index"
              class="field-item"
              draggable="true"
              :class="{ 'selected': selectedField.type === 'form' && selectedField.index === index }"
              @dragstart="handleFieldDragStart($event, 'form', index)"
              @dragend="handleFieldDragEnd"
              @click="selectField('form', index)"
            >
              <span class="field-type">{{ field.type }}</span>
              <span class="field-label">{{ field.label || '未命名字段' }}</span>
              <el-button
                type="danger"
                size="mini"
                @click.stop="removeField('form', index)"
              >
                删除
              </el-button>
            </div>
            <div v-if="formFields.length === 0" class="empty-drop-zone">
              拖拽组件到此处或点击添加字段按钮
            </div>
          </div>
        </el-card>

        <!-- 表格配置 -->
        <el-card class="config-card">
          <div slot="header" class="clearfix">
            <span>表格配置</span>
            <el-button type="primary" size="small" @click="addTableColumn">添加列</el-button>
          </div>
          <div class="table-columns" @drop="handleDrop($event, 'table')" @dragover.prevent>
            <div
              v-for="(column, index) in tableColumns"
              :key="index"
              class="column-item"
              draggable="true"
              :class="{ 'selected': selectedField.type === 'table' && selectedField.index === index }"
              @dragstart="handleFieldDragStart($event, 'table', index)"
              @dragend="handleFieldDragEnd"
              @click="selectField('table', index)"
            >
              <span class="column-type">{{ column.type }}</span>
              <span class="column-label">{{ column.label || '未命名列' }}</span>
              <el-button
                type="danger"
                size="mini"
                @click.stop="removeField('table', index)"
              >
                删除
              </el-button>
            </div>
            <div v-if="tableColumns.length === 0" class="empty-drop-zone">
              拖拽组件到此处或点击添加列按钮
            </div>
          </div>
        </el-card>
      </div>

      <!-- 右侧属性配置 -->
      <el-card class="property-panel">
        <div slot="header" class="clearfix">
          <span>属性配置</span>
        </div>
        <div v-if="!selectedField.type" class="no-selection">
          请选择一个字段或列进行配置
        </div>
        <el-form v-else :model="currentField" label-width="80px">
          <el-form-item label="标签">
            <el-input v-model="currentField.label" placeholder="请输入标签" />
          </el-form-item>
          <el-form-item label="字段名">
            <el-input v-model="currentField.field" placeholder="请输入字段名" />
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="currentField.type" placeholder="请选择类型">
              <el-option
                v-for="component in components"
                :key="component.type"
                :label="component.name"
                :value="component.type"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="占位符">
            <el-input v-model="currentField.placeholder" placeholder="请输入占位符" />
          </el-form-item>
          <el-form-item label="是否必填">
            <el-switch v-model="currentField.required" />
          </el-form-item>
          <el-form-item label="宽度">
            <el-input-number v-model="currentField.width" :min="100" :max="500" />
          </el-form-item>
          <el-form-item label="选项">
            <el-input
              v-if="currentField.type === 'select' || currentField.type === 'radio'"
              v-model="currentField.options"
              placeholder="选项，用逗号分隔"
            />
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <!-- 底部接口配置 -->
    <el-card class="api-config-card">
      <div slot="header" class="clearfix">
        <span>接口配置</span>
      </div>
      <el-form :model="apiConfig" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="API地址">
              <el-input v-model="apiConfig.url" placeholder="请输入接口地址" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="请求方法">
              <el-select v-model="apiConfig.method" placeholder="请选择请求方法">
                <el-option label="GET" value="get" />
                <el-option label="POST" value="post" />
                <el-option label="PUT" value="put" />
                <el-option label="DELETE" value="delete" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="请求头">
          <el-input
            v-model="apiConfig.headers"
            type="textarea"
            rows="3"
            placeholder="请输入请求头，JSON格式"
          />
        </el-form-item>
        <el-form-item label="参数映射">
          <el-input
            v-model="apiConfig.paramsMap"
            type="textarea"
            rows="3"
            placeholder="请输入参数映射，JSON格式"
          />
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作按钮 -->
    <div class="action-buttons">
      <el-button type="primary" size="large" @click="generateCode">生成代码</el-button>
      <el-button type="success" size="large" @click="preview">预览</el-button>
      <el-button type="warning" size="large" @click="saveConfig">保存配置</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CrudBuilder',
  data() {
    return {
      // 组件库
      components: [
        { type: 'input', name: '输入框', icon: '📝' },
        { type: 'select', name: '下拉框', icon: '▼' },
        { type: 'radio', name: '单选框', icon: '⚪' },
        { type: 'checkbox', name: '复选框', icon: '☑️' },
        { type: 'date', name: '日期选择器', icon: '📅' },
        { type: 'time', name: '时间选择器', icon: '⏰' },
        { type: 'datetime', name: '日期时间', icon: '📅⏰' },
        { type: 'number', name: '数字输入', icon: '🔢' },
        { type: 'textarea', name: '文本域', icon: '📋' },
        { type: 'switch', name: '开关', icon: '🔘' }
      ],
      // 表单字段
      formFields: [],
      // 表格列
      tableColumns: [],
      // 接口配置
      apiConfig: {
        url: '',
        method: 'get',
        headers: '{}',
        paramsMap: '{}'
      },
      // 选中的字段
      selectedField: { type: '', index: -1 },
      // 拖拽相关
      draggingComponent: null,
      draggingField: null,
      draggingFieldType: ''
    }
  },
  computed: {
    currentField() {
      if (this.selectedField.type === 'form' && this.selectedField.index >= 0) {
        return this.formFields[this.selectedField.index]
      } else if (this.selectedField.type === 'table' && this.selectedField.index >= 0) {
        return this.tableColumns[this.selectedField.index]
      }
      return null
    }
  },
  created() {
    // 加载配置
    this.loadConfig()
  },
  methods: {
    // 拖拽组件开始
    handleDragStart(event, component) {
      event.dataTransfer.effectAllowed = 'copy'
      event.dataTransfer.setData('component', JSON.stringify(component))
      this.draggingComponent = component
    },
    // 拖拽字段开始
    handleFieldDragStart(event, fieldType, index) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('fieldType', fieldType)
      event.dataTransfer.setData('fieldIndex', index)
      this.draggingField = fieldType === 'form' ? this.formFields[index] : this.tableColumns[index]
      this.draggingFieldType = fieldType
    },
    // 拖拽字段结束
    handleFieldDragEnd(event) {
      this.draggingField = null
      this.draggingFieldType = ''
    },
    // 处理放置
    handleDrop(event, targetType) {
      event.preventDefault()

      if (this.draggingComponent) {
        // 从组件库拖拽
        const component = JSON.parse(event.dataTransfer.getData('component'))
        const newField = {
          type: component.type,
          label: '',
          field: '',
          placeholder: '',
          required: false,
          width: 150,
          options: ''
        }

        if (targetType === 'form') {
          this.formFields.push(newField)
          this.selectField('form', this.formFields.length - 1)
        } else if (targetType === 'table') {
          this.tableColumns.push(newField)
          this.selectField('table', this.tableColumns.length - 1)
        }

        this.draggingComponent = null
      } else if (this.draggingField) {
        // 字段之间拖拽
        const sourceType = this.draggingFieldType
        const sourceIndex = parseInt(event.dataTransfer.getData('fieldIndex'))

        if (sourceType === targetType) {
          // 同一类型内拖拽
          const fields = sourceType === 'form' ? this.formFields : this.tableColumns
          const [movedField] = fields.splice(sourceIndex, 1)

          // 计算放置位置
          const dropZone = event.currentTarget
          const dropItems = dropZone.children
          let dropIndex = dropItems.length

          for (let i = 0; i < dropItems.length; i++) {
            const rect = dropItems[i].getBoundingClientRect()
            const dropY = rect.top + rect.height / 2
            if (event.clientY < dropY) {
              dropIndex = i
              break
            }
          }

          fields.splice(dropIndex, 0, movedField)
          this.selectField(targetType, dropIndex)
        }

        this.draggingField = null
        this.draggingFieldType = ''
      }
    },
    // 选择字段
    selectField(fieldType, index) {
      this.selectedField = { type: fieldType, index: index }
    },
    // 添加表单字段
    addFormField() {
      const newField = {
        type: 'input',
        label: '',
        field: '',
        placeholder: '',
        required: false,
        width: 150,
        options: ''
      }
      this.formFields.push(newField)
      this.selectField('form', this.formFields.length - 1)
    },
    // 添加表格列
    addTableColumn() {
      const newColumn = {
        type: 'input',
        label: '',
        field: '',
        placeholder: '',
        required: false,
        width: 150,
        options: ''
      }
      this.tableColumns.push(newColumn)
      this.selectField('table', this.tableColumns.length - 1)
    },
    // 删除字段
    removeField(fieldType, index) {
      if (fieldType === 'form') {
        this.formFields.splice(index, 1)
      } else if (fieldType === 'table') {
        this.tableColumns.splice(index, 1)
      }

      // 取消选择
      if (this.selectedField.type === fieldType && this.selectedField.index === index) {
        this.selectedField = { type: '', index: -1 }
      } else if (this.selectedField.type === fieldType && this.selectedField.index > index) {
        this.selectedField.index--
      }
    },
    // 生成代码
    generateCode() {
      const config = {
        formFields: this.formFields,
        tableColumns: this.tableColumns,
        apiConfig: this.apiConfig
      }

      const code = JSON.stringify(config, null, 2)
      this.$notify({
        title: '代码已生成',
        message: '配置已生成JSON代码，可在控制台查看',
        type: 'success'
      })
      console.log('CRUD配置:', config)
      console.log('生成的代码:', code)

      // 可以在这里添加代码生成逻辑，例如生成Vue组件代码
      const vueCode = this.generateVueCode(config)
      console.log('生成的Vue代码:', vueCode)
    },
    // 生成Vue代码
    generateVueCode(config) {
      // 构建表格列HTML
      const tableColumnsHTML = config.tableColumns.map(column => {
        return '<el-table-column prop="' + column.field + '" label="' + column.label + '" width="' + column.width + '" />'
      }).join('\n')

      // 构建API调用部分
      const apiCallHTML = `const response = await this.$axios.${config.apiConfig.method}(${JSON.stringify(config.apiConfig.url)}, {
        params: { ...this.form, ...this.pagination },
        headers: ${JSON.stringify(config.apiConfig.headers)}
      });`

      // 构建表单字段HTML
      const formFieldsHTML = config.formFields.map(field => {
        let inputHTML = ''
        if (field.type === 'input') {
          inputHTML = '<el-input v-model="form.' + field.field + '" placeholder="' + field.placeholder + '" clearable />'
        } else if (field.type === 'select') {
          const optionsHTML = field.options.split(',').map(opt => {
            const value = opt.trim()
            return '<el-option label="' + value + '" value="' + value + '" />'
          }).join('')
          inputHTML = '<el-select v-model="form.' + field.field + '" placeholder="' + field.placeholder + '" clearable>' + optionsHTML + '</el-select>'
        } else if (field.type === 'date-picker') {
          inputHTML = '<el-date-picker v-model="form.' + field.field + '" type="date" placeholder="' + field.placeholder + '" clearable style="width: 200px;" />'
        }
        return '<el-form-item label="' + field.label + '" prop="' + field.field + '">' + inputHTML + '</el-form-item>'
      }).join('\n')

      // 拼接完整的Vue代码
      const vueCode = `
<template>
  <div class="crud-container">
    <el-form :model="form" :inline="true" label-width="80px" style="margin-bottom: 20px;">
      ${formFieldsHTML}
      <el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="tableData" stripe border v-loading="loading">
      ${tableColumnsHTML}
      <el-table-column label="操作" width="180">
        <template slot-scope="scope">
          <el-button type="primary" size="mini" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button type="danger" size="mini" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div style="text-align: right; margin-top: 20px;">
      <el-pagination
        :current-page="pagination.current"
        :page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        layout="total, sizes, prev, pager, next, jumper"
      />
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      form: {},
      tableData: [],
      loading: false,
      pagination: {
        current: 1,
        size: 10,
        total: 0
      }
    };
  },
  created() {
    this.fetchData();
  },
  methods: {
    async fetchData() {
      this.loading = true;
      try {
        ${apiCallHTML}
        this.tableData = response.data.data;
        this.pagination.total = response.data.total;
      } catch (error) {
        this.$message.error('获取数据失败');
      } finally {
        this.loading = false;
      }
    },
    handleSearch() {
      this.pagination.current = 1;
      this.fetchData();
    },
    handleReset() {
      this.form = {};
      this.pagination.current = 1;
      this.fetchData();
    },
    handleEdit(row) {
      this.$message.info('编辑功能待实现');
    },
    handleDelete(row) {
      this.$message.info('删除功能待实现');
    },
    handleSizeChange(size) {
      this.pagination.size = size;
      this.pagination.current = 1;
      this.fetchData();
    },
    handleCurrentChange(current) {
      this.pagination.current = current;
      this.fetchData();
    }
  }
};
<\/script>

<style scoped>
.crud-container {
  padding: 20px;
}
<\/style>
`

      return vueCode
    },
    // 预览
    preview() {
      const config = {
        formFields: this.formFields,
        tableColumns: this.tableColumns,
        apiConfig: this.apiConfig
      }

      // 可以在这里添加预览逻辑
      this.$notify({
        title: '预览',
        message: '预览功能开发中...',
        type: 'info'
      })
      console.log('预览配置:', config)
    },
    // 保存配置
    saveConfig() {
      const config = {
        formFields: this.formFields,
        tableColumns: this.tableColumns,
        apiConfig: this.apiConfig
      }

      // 可以在这里添加保存逻辑，例如保存到本地存储或服务器
      localStorage.setItem('crudConfig', JSON.stringify(config))
      this.$notify({
        title: '保存成功',
        message: '配置已保存到本地存储',
        type: 'success'
      })
    },
    // 加载配置
    loadConfig() {
      const config = localStorage.getItem('crudConfig')
      if (config) {
        const parsedConfig = JSON.parse(config)
        this.formFields = parsedConfig.formFields || []
        this.tableColumns = parsedConfig.tableColumns || []
        this.apiConfig = parsedConfig.apiConfig || this.apiConfig
        this.$notify({
          title: '加载成功',
          message: '配置已从本地存储加载',
          type: 'success'
        })
      }
    }
  }
}
</script>

<style scoped>
.crud-builder-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.header-card {
  margin-bottom: 20px;
  text-align: center;
}

.header-card h2 {
  margin: 0 0 10px 0;
  color: #333;
}

.header-card p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.main-content {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.component-library {
  width: 200px;
  min-width: 200px;
  max-height: 600px;
  overflow-y: auto;
}

.config-area {
  flex: 1;
  min-width: 500px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.property-panel {
  width: 300px;
  min-width: 300px;
  max-height: 600px;
  overflow-y: auto;
}

.component-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.component-item {
  padding: 12px;
  background-color: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  cursor: move;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
}

.component-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

.component-icon {
  font-size: 18px;
}

.component-name {
  font-size: 14px;
  color: #333;
}

.config-card {
  max-height: 300px;
  overflow-y: auto;
}

.form-fields, .table-columns {
  min-height: 150px;
  padding: 10px;
  border: 2px dashed #dcdfe6;
  border-radius: 4px;
  transition: all 0.3s;
}

.form-fields:hover, .table-columns:hover {
  border-color: #409eff;
  background-color: rgba(64, 158, 255, 0.05);
}

.field-item, .column-item {
  padding: 12px;
  margin-bottom: 10px;
  background-color: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  cursor: move;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.3s;
}

.field-item:hover, .column-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.field-item.selected, .column-item.selected {
  border-color: #409eff;
  background-color: rgba(64, 158, 255, 0.1);
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.field-type, .column-type {
  padding: 4px 8px;
  background-color: #ecf5ff;
  color: #409eff;
  border-radius: 4px;
  font-size: 12px;
  margin-right: 8px;
}

.field-label, .column-label {
  flex: 1;
  color: #333;
  font-size: 14px;
}

.empty-drop-zone {
  text-align: center;
  padding: 40px 0;
  color: #909399;
  font-size: 14px;
}

.no-selection {
  text-align: center;
  padding: 40px 0;
  color: #909399;
  font-size: 14px;
}

.api-config-card {
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
}
</style>
