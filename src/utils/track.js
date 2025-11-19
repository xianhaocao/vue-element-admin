// 前端埋点工具类
class Tracker {
  constructor() {
    this.data = {
      pageVisits: [], // 页面访问记录
      pageStays: [], // 页面停留记录
      clicks: [] // 点击事件记录
    }
    this.currentPage = null
    this.pageStartTime = null
    this.init()
  }

  // 初始化
  init() {
    // 监听页面加载完成
    window.addEventListener('load', this.trackPageVisit.bind(this))
    // 监听页面离开
    window.addEventListener('unload', this.trackPageStay.bind(this))
    // 监听页面卸载事件，确保数据保存
    window.addEventListener('beforeunload', () => {
      // 记录当前页面的停留时间
      if (this.currentPage) {
        this.trackPageStay()
      }
      // 保存数据到localStorage
      this.saveData()
    })
    // 监听路由变化（Vue Router）- 延迟执行确保router已挂载
    setTimeout(() => {
      if (window.$router) {
        this.setupRouterTracker()
      }
    }, 0)
  }

  // 设置路由监听（Vue Router）
  setupRouterTracker() {
    const router = window.$router
    // 路由进入时记录页面访问
    router.beforeEach((to, from, next) => {
      // 记录上一个页面的停留时间
      if (this.currentPage) {
        this.trackPageStay()
      }
      next()
    })
    // 路由进入后记录新页面访问
    router.afterEach((to, from) => {
      this.trackPageVisit(to)
    })
  }

  // 记录页面访问
  trackPageVisit(route = null) {
    const pageInfo = route || this.getCurrentPageInfo()
    this.currentPage = pageInfo
    this.pageStartTime = Date.now()

    const visitRecord = {
      page: pageInfo.path,
      title: pageInfo.title,
      timestamp: Date.now(),
      referrer: document.referrer
    }

    this.data.pageVisits.push(visitRecord)
    this.saveData()
  }

  // 记录页面停留时间
  trackPageStay() {
    if (!this.currentPage || !this.pageStartTime) return

    const stayTime = Date.now() - this.pageStartTime
    const stayRecord = {
      page: this.currentPage.path,
      title: this.currentPage.title,
      startTime: this.pageStartTime,
      endTime: Date.now(),
      duration: stayTime
    }

    this.data.pageStays.push(stayRecord)
    this.saveData()

    // 重置当前页面信息
    this.currentPage = null
    this.pageStartTime = null
  }

  // 记录点击事件
  trackClick(element, eventName = 'click', extra = {}) {
    const clickRecord = {
      page: this.currentPage ? this.currentPage.path : this.getCurrentPageInfo().path,
      element: this.getElementInfo(element),
      eventName,
      timestamp: Date.now(),
      extra
    }

    this.data.clicks.push(clickRecord)
    this.saveData()
  }

  // 获取当前页面信息
  getCurrentPageInfo() {
    return {
      path: window.location.pathname,
      title: document.title
    }
  }

  // 获取元素信息
  getElementInfo(element) {
    let selector = ''
    if (element.id) {
      selector = `#${element.id}`
    } else if (element.className) {
      selector = `.${element.className.split(' ').join('.')}`
    } else {
      selector = element.tagName.toLowerCase()
    }
    return selector
  }

  // 保存数据到localStorage
  saveData() {
    localStorage.setItem('trackData', JSON.stringify(this.data))
  }

  // 从localStorage加载数据
  loadData() {
    const savedData = localStorage.getItem('trackData')
    if (savedData) {
      this.data = JSON.parse(savedData)
    }
  }

  // 清除所有埋点数据
  clearData() {
    this.data = {
      pageVisits: [],
      pageStays: [],
      clicks: []
    }
    localStorage.removeItem('trackData')
  }

  // 获取埋点数据
  getData() {
    return this.data
  }

  // 统计页面访问量
  getPageVisitStats() {
    const stats = {}
    this.data.pageVisits.forEach(visit => {
      if (stats[visit.page]) {
        stats[visit.page]++
      } else {
        stats[visit.page] = 1
      }
    })
    return stats
  }

  // 统计页面停留时间
  getPageStayStats() {
    const stats = {}
    this.data.pageStays.forEach(stay => {
      if (stats[stay.page]) {
        stats[stay.page].totalDuration += stay.duration
        stats[stay.page].count++
      } else {
        stats[stay.page] = {
          totalDuration: stay.duration,
          count: 1,
          avgDuration: stay.duration
        }
      }
    })
    // 计算平均停留时间
    for (const page in stats) {
      stats[page].avgDuration = Math.round(stats[page].totalDuration / stats[page].count)
    }
    return stats
  }

  // 统计点击事件
  getClickStats() {
    const stats = {}
    this.data.clicks.forEach(click => {
      const key = `${click.page}-${click.element}-${click.eventName}`
      if (stats[key]) {
        stats[key]++
      } else {
        stats[key] = 1
      }
    })
    return stats
  }
}

// 实例化并导出
export default new Tracker()
