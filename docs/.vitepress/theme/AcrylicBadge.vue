<script setup>
/**
 * 亚克力机能风徽章组件（替代 VitePress 默认主题的 VPBadge）
 * 用法与原生 <Badge type="warning" text="WIP" /> 完全兼容。
 */
defineProps({
  type: {
    type: String,
    default: 'tip'
  },
  text: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <span class="acrylic-badge" :class="`acrylic-badge--${type}`">
    <slot>{{ text }}</slot>
  </span>
</template>
