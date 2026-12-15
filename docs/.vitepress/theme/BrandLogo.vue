<script setup>
/**
 * 顶部品牌标识（首页与所有文档页共用）
 * 包含「黄金时代科幻」同心圆轨道弧线几何徽标 + 2050 编号块 + 站点标题。
 */
import { withBase } from 'vitepress'
</script>

<template>
  <div class="vp-nav-left">
    <svg
      class="brand-orbital"
      viewBox="0 0 28 28"
      width="26"
      height="26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="11.5" stroke="#121211" stroke-width="1" stroke-dasharray="18 6 8 6" opacity="0.72" />
      <path d="M6.5 14A7.5 7.5 0 0 1 19.3 8.7" stroke="#FC3D21" stroke-width="1.5" stroke-linecap="round" />
      <path d="M21.5 14A7.5 7.5 0 0 1 8.7 19.3" stroke="#121211" stroke-width="1.2" stroke-linecap="round" opacity="0.85" />
      <circle cx="14" cy="14" r="2.2" fill="#121211" />
      <circle cx="19.3" cy="8.7" r="1.8" fill="#FC3D21" />
    </svg>
    <span class="brand-badge">2050</span>
    <a class="brand-title" :href="withBase('/')">2050 TRPG 规则不全书</a>
  </div>
</template>
