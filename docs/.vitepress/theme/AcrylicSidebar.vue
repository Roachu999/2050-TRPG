<script setup>
/**
 * 左侧折叠目录侧边栏（首页与所有文档页共用）
 * ---------------------------------------------------------------------------
 * - 数据源：navTree.js 的 NAV_TREE
 * - 折叠状态：通过 sidebarState.mjs 持久化到 localStorage
 * - 移动端（≤960px）：默认折叠为紧凑栏，点击「展开目录」再展开，避免挡住正文
 */
import { computed, onMounted, reactive, ref } from 'vue'
import { withBase } from 'vitepress'
import { NAV_TREE } from './navTree.js'
import { mergeSidebarGroups, readSidebarGroups, saveSidebarGroups } from './sidebarState.mjs'

const props = defineProps({
  /** 当前页面标准化路径（如 /classes/hero），首页可为空 */
  currentPath: {
    type: String,
    default: ''
  }
})

function collectGroups(nodes, acc = {}) {
  nodes.forEach((node) => {
    if (node.items) {
      acc[node.key] = node.open !== false
      collectGroups(node.items, acc)
    }
  })
  return acc
}

/** 查找包含当前路径的祖先分组 key，确保当前页在侧边栏中可见 */
function findAncestorKeys(nodes, target, trail = []) {
  for (const node of nodes) {
    if (node.link === target) return trail
    if (node.items) {
      const hit = findAncestorKeys(node.items, target, [...trail, node.key])
      if (hit) return hit
    }
  }
  return null
}

const groupOpen = reactive(collectGroups(NAV_TREE))
const mobileOpen = ref(false)
const anyGroupOpen = computed(() => Object.values(groupOpen).some(Boolean))

function toggleGroup(key) {
  groupOpen[key] = !groupOpen[key]
  saveSidebarGroups(groupOpen)
}

function toggleAllGroups(open) {
  Object.keys(groupOpen).forEach((key) => {
    groupOpen[key] = open
  })
  saveSidebarGroups(groupOpen)
}

onMounted(() => {
  const merged = mergeSidebarGroups({ ...groupOpen }, readSidebarGroups())
  Object.keys(merged).forEach((key) => {
    groupOpen[key] = merged[key]
  })
  if (props.currentPath) {
    const ancestors = findAncestorKeys(NAV_TREE, props.currentPath)
    if (ancestors) {
      ancestors.forEach((key) => {
        groupOpen[key] = true
      })
    }
  }
})
</script>

<template>
  <aside class="acrylic-card index-sidebar" :class="{ 'is-mobile-open': mobileOpen }">
    <span class="corner-mark corner-tl"></span>
    <span class="corner-mark corner-tr"></span>
    <span class="corner-mark corner-bl"></span>
    <span class="corner-mark corner-br"></span>

    <div class="sidebar-head">
      <div class="sidebar-title">
        <span class="num-box">IDX</span>
        <span>ARCHIVE INDEX // 目录</span>
      </div>
      <div class="sidebar-head-actions">
        <button
          type="button"
          class="sidebar-mini-btn sidebar-toggle-all"
          :title="anyGroupOpen ? '收起所有分组' : '展开所有分组'"
          @click="toggleAllGroups(!anyGroupOpen)"
        >
          {{ anyGroupOpen ? '全部收起' : '全部展开' }}
        </button>
        <button
          type="button"
          class="sidebar-mini-btn sidebar-mobile-toggle"
          :aria-expanded="String(mobileOpen)"
          @click="mobileOpen = !mobileOpen"
        >
          {{ mobileOpen ? '收起目录 ▴' : '展开目录 ▾' }}
        </button>
      </div>
    </div>

    <nav class="sidebar-nav" aria-label="站点目录">
      <ul class="sidebar-list">
        <template v-for="node in NAV_TREE" :key="node.text">
          <li v-if="!node.items">
            <a
              class="sidebar-link sidebar-link-top"
              :class="{ 'is-active': currentPath && currentPath === node.link }"
              :href="withBase(node.link)"
              @click="mobileOpen = false"
            >{{ node.text }}</a>
          </li>

          <li v-else class="sidebar-group">
            <button
              type="button"
              class="sidebar-group-head"
              :aria-expanded="String(!!groupOpen[node.key])"
              @click="toggleGroup(node.key)"
            >
              <span class="chev" :class="{ open: groupOpen[node.key] }">▸</span>
              <span v-if="node.icon" class="sidebar-group-icon" aria-hidden="true">
                <!-- 核心系统：战术网格手册 -->
                <svg v-if="node.icon === 'core'" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="square">
                  <rect x="2.5" y="2" width="11" height="12" />
                  <line x1="5.5" y1="2" x2="5.5" y2="14" />
                  <line x1="8" y1="5.5" x2="11" y2="5.5" />
                  <line x1="8" y1="8.5" x2="11" y2="8.5" />
                </svg>
                <!-- 种族：极简双螺旋基因节点 -->
                <svg v-else-if="node.icon === 'race'" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
                  <path d="M4.5 2C4.5 6 11.5 6 11.5 10C11.5 12 9.5 13.5 4.5 14" />
                  <path d="M11.5 2C11.5 6 4.5 6 4.5 10C4.5 12 6.5 13.5 11.5 14" />
                  <line x1="5.5" y1="4.5" x2="10.5" y2="4.5" />
                  <line x1="5.5" y1="11.5" x2="10.5" y2="11.5" />
                </svg>
                <!-- 职业：战术菱形徽记 -->
                <svg v-else-if="node.icon === 'classes'" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="miter">
                  <polygon points="8,1.8 14,8 8,14.2 2,8" />
                  <circle cx="8" cy="8" r="1.8" fill="currentColor" stroke="none" />
                </svg>
                <!-- 世界观与势力：轨道经纬仪 -->
                <svg v-else-if="node.icon === 'lore'" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.35">
                  <circle cx="8" cy="8" r="5.8" />
                  <ellipse cx="8" cy="8" rx="2.6" ry="5.8" />
                  <line x1="2.2" y1="8" x2="13.8" y2="8" />
                </svg>
              </span>
              <span class="sidebar-group-text">{{ node.text }}</span>
            </button>

            <div class="sidebar-collapse" :class="{ open: groupOpen[node.key] }">
              <div class="sidebar-collapse-inner">
                <ul class="sidebar-sublist">
                  <template v-for="item in node.items" :key="item.text">
                    <li v-if="!item.items">
                      <a
                        class="sidebar-link"
                        :class="{ 'is-active': currentPath && currentPath === item.link }"
                        :href="withBase(item.link)"
                        @click="mobileOpen = false"
                      >{{ item.text }}</a>
                    </li>

                    <li v-else class="sidebar-nested">
                      <div class="sidebar-nested-row">
                        <a
                          v-if="item.link"
                          class="sidebar-link"
                          :class="{ 'is-active': currentPath && currentPath === item.link }"
                          :href="withBase(item.link)"
                          @click="mobileOpen = false"
                        >{{ item.text }}</a>
                        <span v-else class="sidebar-link">{{ item.text }}</span>
                        <button
                          type="button"
                          class="chev-btn"
                          :aria-expanded="String(!!groupOpen[item.key])"
                          @click="toggleGroup(item.key)"
                        >
                          <span class="chev" :class="{ open: groupOpen[item.key] }">▸</span>
                        </button>
                      </div>

                      <div class="sidebar-collapse" :class="{ open: groupOpen[item.key] }">
                        <div class="sidebar-collapse-inner">
                          <ul class="sidebar-sublist sidebar-sublist-2">
                            <li v-for="leaf in item.items" :key="leaf.text">
                              <a
                                class="sidebar-link"
                                :class="{ 'is-active': currentPath && currentPath === leaf.link }"
                                :href="withBase(leaf.link)"
                                @click="mobileOpen = false"
                              >{{ leaf.text }}</a>
                            </li>
                          </ul>
                          <div v-if="!item.items.length" class="sidebar-empty">STANDBY // 暂无子项</div>
                        </div>
                      </div>
                    </li>
                  </template>
                </ul>
              </div>
            </div>
          </li>
        </template>
      </ul>
    </nav>
  </aside>
</template>
