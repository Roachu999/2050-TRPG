<script setup>
/**
 * 站点布局分发器：
 *   - 首页 (docs/index.md 带 `layout: collage`) → 乳白亚克力自由拼贴版式
 *   - 子页面 (frontmatter 带 `layout: collage-doc`) → 条目式拼贴文档版式
 *     （正常纵向列表，每个条目一张独立卡片；目前用于 classes/*.md）
 *   - 其余全部文档页 → 原样交回 VitePress 默认主题，排版与导航完全不变
 *
 * 注意：CollageDoc 必须用 page.relativePath 作 key。
 * 条目卡是把 <Content /> 渲染出的节点重新搬运进卡片得到的；若复用同一个组件
 * 实例，Vue 会在旧卡片里打补丁、导致切换页面后卡片内容不刷新。加 key 后每次
 * 路由切换都会重建组件，内容与卡片一起重新生成。
 */
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import CollageHome from './CollageHome.vue'
import CollageDoc from './CollageDoc.vue'

const { frontmatter, page } = useData()
</script>

<template>
  <CollageHome v-if="frontmatter.layout === 'collage'" />
  <CollageDoc v-else-if="frontmatter.layout === 'collage-doc'" :key="page.relativePath" />
  <DefaultTheme.Layout v-else />
</template>
