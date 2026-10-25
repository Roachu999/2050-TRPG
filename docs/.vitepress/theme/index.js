/**
 * VitePress 主题入口
 * ---------------------------------------------------------------------------
 * 这里只做两件事，不改动默认主题的任何既有行为：
 *   1. 继承默认主题 (extends: DefaultTheme) —— 文档页、侧边栏、本地搜索全部照旧
 *   2. 用 Layout.vue 分发定制版式：collage（首页）/ collage-doc（条目式文档页）
 */
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import './collage.css'
import './collage-doc.css'

export default {
  extends: DefaultTheme,
  Layout
}
