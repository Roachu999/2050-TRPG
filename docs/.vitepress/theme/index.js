/**
 * VitePress 主题入口（纯亚克力定制主题，已彻底移除默认主题）
 * ---------------------------------------------------------------------------
 *   1. 使用自研 Layout.vue：首页为自由拼贴，其余全部页面统一为条目式亚克力文档
 *   2. 注册全局组件：<Badge />（徽章）与 <Illust />（插图与取景框预留槽）
 */
import Layout from './Layout.vue'
import AcrylicBadge from './AcrylicBadge.vue'
import AcrylicIllust from './AcrylicIllust.vue'
import './collage.css'
import './collage-doc.css'

export default {
  Layout,
  enhanceApp({ app }) {
    app.component('Badge', AcrylicBadge)
    app.component('Illust', AcrylicIllust)
  }
}
