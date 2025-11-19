<template>
  <div class="analytics-container">
    <h2>前端埋点数据分析</h2>

    <el-row :gutter="20">
      <!-- 页面访问量统计 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card">
          <div slot="header">
            <span>页面访问量</span>
          </div>
          <div id="page-visit-chart" class="chart" style="height: 300px;" />
        </el-card>
      </el-col>

      <!-- 页面平均停留时间 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card">
          <div slot="header">
            <span>页面平均停留时间(秒)</span>
          </div>
          <div id="page-stay-chart" class="chart" style="height: 300px;" />
        </el-card>
      </el-col>

      <!-- 点击事件统计 -->
      <el-col :xs="24">
        <el-card class="chart-card">
          <div slot="header">
            <span>点击事件统计</span>
          </div>
          <div id="click-chart" class="chart" style="height: 400px;" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据详情 -->
    <el-row style="margin-top: 20px;">
      <el-col :xs="24">
        <el-card>
          <div slot="header">
            <span>数据详情</span>
            <el-button type="danger" size="small" style="float: right;" @click="clearData">
              清除所有数据
            </el-button>
          </div>

          <el-tabs v-model="activeTab">
            <!-- 页面访问记录 -->
            <el-tab-pane label="页面访问记录" name="visits">
              <el-table :data="visitTableData" border style="width: 100%">
                <el-table-column prop="page" label="页面路径" width="300" />
                <el-table-column prop="title" label="页面标题" width="200" />
                <el-table-column prop="timestamp" label="访问时间" width="200" :formatter="formatTime" />
                <el-table-column prop="referrer" label="来源页面" />
              </el-table>
            </el-tab-pane>

            <!-- 页面停留记录 -->
            <el-tab-pane label="页面停留记录" name="stays">
              <el-table :data="stayTableData" border style="width: 100%">
                <el-table-column prop="page" label="页面路径" width="300" />
                <el-table-column prop="title" label="页面标题" width="200" />
                <el-table-column prop="startTime" label="开始时间" width="200" :formatter="formatTime" />
                <el-table-column prop="endTime" label="结束时间" width="200" :formatter="formatTime" />
                <el-table-column prop="duration" label="停留时间(秒)" width="150" :formatter="formatDuration" />
              </el-table>
            </el-tab-pane>

            <!-- 点击事件记录 -->
            <el-tab-pane label="点击事件记录" name="clicks">
              <el-table :data="clickTableData" border style="width: 100%">
                <el-table-column prop="page" label="页面路径" width="300" />
                <el-table-column prop="element" label="元素" width="200" />
                <el-table-column prop="eventName" label="事件类型" width="150" />
                <el-table-column prop="timestamp" label="时间" width="200" :formatter="formatTime" />
              </el-table>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import echarts from 'echarts'
import track from '@/utils/track'
import resize from '@/components/Charts/mixins/resize'

export default {
  name: 'Analytics',
  mixins: [resize],
  data() {
    return {
      activeTab: 'visits',
      pageVisitChart: null,
      pageStayChart: null,
      clickChart: null,
      visitTableData: [],
      stayTableData: [],
      clickTableData: []
    }
  },
  watch: {
    // 监听路由变化，重新加载数据
    '$route'(to, from) {
      track.loadData()
      this.initPageVisitChart()
      this.initPageStayChart()
      this.initClickChart()
      this.updateTableData()
    }
  },
  mounted() {
    // 加载埋点数据
    track.loadData()
    // 初始化图表
    this.initPageVisitChart()
    this.initPageStayChart()
    this.initClickChart()
    // 更新表格数据
    this.updateTableData()
  },
  beforeDestroy() {
    // 销毁图表
    this.pageVisitChart && this.pageVisitChart.dispose()
    this.pageStayChart && this.pageStayChart.dispose()
    this.clickChart && this.clickChart.dispose()
  },
  methods: {
    // 初始化页面访问量图表
    initPageVisitChart() {
      this.pageVisitChart = echarts.init(document.getElementById('page-visit-chart'))
      const stats = track.getPageVisitStats()
      const pages = Object.keys(stats)
      const counts = Object.values(stats)

      this.pageVisitChart.setOption({
        title: {
          text: '页面访问量统计',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        xAxis: {
          type: 'category',
          data: pages,
          axisLabel: {
            rotate: 45
          }
        },
        yAxis: {
          type: 'value',
          name: '访问次数'
        },
        series: [{
          data: counts,
          type: 'bar',
          itemStyle: {
            color: '#67C23A'
          }
        }]
      })
    },

    // 初始化页面停留时间图表
    initPageStayChart() {
      this.pageStayChart = echarts.init(document.getElementById('page-stay-chart'))
      const stats = track.getPageStayStats()
      const pages = Object.keys(stats)
      const avgDurations = pages.map(page => stats[page].avgDuration / 1000) // 转换为秒

      this.pageStayChart.setOption({
        title: {
          text: '页面平均停留时间',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          formatter: '{b}: {c}秒'
        },
        xAxis: {
          type: 'category',
          data: pages,
          axisLabel: {
            rotate: 45
          }
        },
        yAxis: {
          type: 'value',
          name: '秒'
        },
        series: [{
          data: avgDurations,
          type: 'bar',
          itemStyle: {
            color: '#409EFF'
          }
        }]
      })
    },

    // 初始化点击事件图表
    initClickChart() {
      this.clickChart = echarts.init(document.getElementById('click-chart'))
      const stats = track.getClickStats()
      const categories = Object.keys(stats)
      const counts = Object.values(stats)

      this.clickChart.setOption({
        title: {
          text: '点击事件统计',
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}次'
        },
        legend: {
          orient: 'vertical',
          left: 'left'
        },
        series: [{
          name: '点击次数',
          type: 'pie',
          radius: '50%',
          data: categories.map((category, index) => ({
            name: category,
            value: counts[index]
          })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }]
      })
    },

    // 更新表格数据
    updateTableData() {
      const data = track.getData()
      this.visitTableData = data.pageVisits
      this.stayTableData = data.pageStays
      this.clickTableData = data.clicks
    },

    // 格式化时间
    formatTime(row, column) {
      const date = new Date(row[column.property])
      return date.toLocaleString()
    },

    // 格式化停留时间
    formatDuration(row, column) {
      return Math.round(row[column.property] / 1000) + '秒'
    },

    // 清除所有数据
    clearData() {
      this.$confirm('确定要清除所有埋点数据吗？', '提示', {
        type: 'warning'
      }).then(() => {
        track.clearData()
        // 重新初始化图表
        this.initPageVisitChart()
        this.initPageStayChart()
        this.initClickChart()
        // 更新表格数据
        this.updateTableData()
        this.$message.success('数据已清除')
      }).catch(() => {
        // 取消操作
      })
    }
  }
}
</script>

<style scoped>
.analytics-container {
  padding: 20px;
}

.chart-card {
  margin-bottom: 20px;
}

.chart {
  width: 100%;
  height: 300px;
}
</style>
