<script setup>
/**
 * 全站布局分发器（纯亚克力主题，无默认主题回退）：
 *   - 首页 (frontmatter.layout === 'collage') → 乳白亚克力自由拼贴版式
 *   - 其余全部页面（含文档页与 404 页）     → 统一条目式亚克力文档版式
 *
 * 注意：CollageDoc 必须用 page.relativePath（或 404 键）作 key，
 * 确保每次路由切换都会重建组件、重新把 <Content /> 拆分为独立条目卡。
 */
import { computed } from 'vue'
import { useData } from 'vitepress'
import CollageHome from './CollageHome.vue'
import CollageDoc from './CollageDoc.vue'

const { frontmatter, page } = useData()

const docKey = computed(() => (page.value.isNotFound ? '__404__' : page.value.relativePath))
</script>

<template>
  <CollageHome v-if="frontmatter.layout === 'collage'" />
  <CollageDoc v-else :key="docKey" />
</template>
