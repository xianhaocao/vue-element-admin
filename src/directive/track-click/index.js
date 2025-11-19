import track from '@/utils/track'

const trackClick = {
  inserted: function(el, binding) {
    // 为元素添加点击事件监听
    const handleClick = () => {
      // 获取指令参数
      const eventName = binding.arg || 'click'
      const extra = binding.value || {}
      // 调用埋点工具
      track.trackClick(el, eventName, extra)
    }
    el.addEventListener('click', handleClick)
    // 将事件处理函数存储在元素上，以便后续移除
    el.__trackClickHandler__ = handleClick
  },
  // 组件更新时重新绑定事件
  update: function(el, binding) {
    // 先移除旧事件
    if (el.__trackClickHandler__) {
      el.removeEventListener('click', el.__trackClickHandler__)
    }
    // 再添加新事件
    const handleClick = () => {
      const eventName = binding.arg || 'click'
      const extra = binding.value || {}
      track.trackClick(el, eventName, extra)
    }
    el.addEventListener('click', handleClick)
    el.__trackClickHandler__ = handleClick
  },
  // 组件销毁时移除事件
  unbind: function(el) {
    if (el.__trackClickHandler__) {
      el.removeEventListener('click', el.__trackClickHandler__)
      delete el.__trackClickHandler__
    }
  }
}

export default trackClick
