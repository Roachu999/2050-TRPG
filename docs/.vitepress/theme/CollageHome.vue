<script setup>
/**
 * 2050-TRPG 首页 / 乳白亚克力自由拼贴版式
 * ---------------------------------------------------------------------------
 *   - 底层固定层：复用 AcrylicBackdrop（64px 战术网格 + 等高线 + 雷达环 + 通信数据流）
 *   - 顶部：亚克力导航栏 + 左右滑动胶囊开关 (GRID / COLLAGE) + 一键复位
 *   - 左侧：复用 AcrylicSidebar（单一导航数据源 + 折叠状态持久化）
 *   - 舞台：6 张乳白亚克力卡片，默认规整网格排列；切到拼贴模式可自由拖拽
 */
import { computed, reactive, ref } from 'vue'
import { withBase } from 'vitepress'
import AcrylicBackdrop from './AcrylicBackdrop.vue'
import AcrylicSidebar from './AcrylicSidebar.vue'
import BrandLogo from './BrandLogo.vue'
import { TOP_NAV } from './navTree.js'

/* 拼贴模式下的错位预设（规整网格模式不生效，仅供自由拼贴使用） */
const INITIAL = {
  'MOD-01': { x: 8, y: 6, rot: -0.8, z: 12 },
  'MOD-02': { x: -26, y: 28, rot: 1.2, z: 14 },
  'MOD-03': { x: 14, y: -18, rot: 0.9, z: 13 },
  'MOD-04': { x: -8, y: 16, rot: -1.1, z: 15 },
  'MOD-05': { x: -18, y: -12, rot: 0.7, z: 11 },
  'MOD-06': { x: 6, y: 22, rot: 0, z: 10 }
}

const cardState = reactive(
  Object.fromEntries(Object.entries(INITIAL).map(([id, v]) => [id, { ...v }]))
)

const isCollageMode = ref(false)
const draggingId = ref('')
const activeCard = ref('NONE')
const acrylicOpacity = ref(84)

let highestZ = 20
let dragCtx = null

const modeLabel = computed(() => (isCollageMode.value ? 'COLLAGE MODE' : 'GRID MODE'))
const modeSub = computed(() => (isCollageMode.value ? '自由拼贴・可拖拽' : '规整网格・已锁定'))
const statusHint = computed(() =>
  isCollageMode.value
    ? '拖拽任意卡片可自由摆放，观察边缘对底层等高线的折射效果'
    : '当前为规整网格排列；切换右上开关可进入自由拼贴模式'
)
const rootStyle = computed(() => ({
  '--acrylic-opacity': (acrylicOpacity.value / 100).toFixed(2)
}))

function formatCoord(num) {
  const rounded = Math.round(num)
  const sign = rounded >= 0 ? '+' : '-'
  return `${sign}${String(Math.abs(rounded)).padStart(3, '0')}`
}

function displayCoord(id, axis) {
  const s = cardState[id]
  return formatCoord(isCollageMode.value ? s[axis] : 0)
}

function cardStyle(id) {
  const s = cardState[id]
  if (!isCollageMode.value) {
    return { zIndex: s.z, transform: 'translate3d(0px, 0px, 0px) rotate(0deg)' }
  }
  return {
    zIndex: s.z,
    transform: `translate3d(${s.x}px, ${s.y}px, 0px) rotate(${s.rot}deg)`
  }
}

function toggleMode() {
  isCollageMode.value = !isCollageMode.value
}

function resetDesk() {
  isCollageMode.value = false
  Object.entries(INITIAL).forEach(([id, v]) => Object.assign(cardState[id], v))
  highestZ = 20
  activeCard.value = 'DESK_RESET_TO_GRID_OK'
}

function onPointerDown(e) {
  if (!isCollageMode.value) return
  const target = e.target
  if (!target || !target.closest) return
  if (target.closest('a, button, input')) return
  const card = target.closest('.acrylic-card')
  if (!card) return
  const id = card.dataset.cardId
  const s = cardState[id]
  if (!s) return

  highestZ += 1
  s.z = highestZ
  draggingId.value = id
  dragCtx = {
    id,
    card,
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    baseX: s.x,
    baseY: s.y
  }
  if (card.setPointerCapture) {
    try {
      card.setPointerCapture(e.pointerId)
    } catch (err) {
      /* 忽略捕获失败，退化为普通拖拽 */
    }
  }
  activeCard.value = `${id} [DRAGGING]`
}

function onPointerMove(e) {
  if (!dragCtx || e.pointerId !== dragCtx.pointerId) return
  const s = cardState[dragCtx.id]
  s.x = dragCtx.baseX + (e.clientX - dragCtx.startX)
  s.y = dragCtx.baseY + (e.clientY - dragCtx.startY)
}

function endDrag() {
  if (!dragCtx) return
  const { card, id, pointerId } = dragCtx
  if (card.hasPointerCapture && card.hasPointerCapture(pointerId)) {
    try {
      card.releasePointerCapture(pointerId)
    } catch (err) {
      /* 忽略释放失败 */
    }
  }
  activeCard.value = `${id} [LOCKED]`
  draggingId.value = ''
  dragCtx = null
}
</script>

<template>
  <div class="collage-root" :style="rootStyle">
    <AcrylicBackdrop />

    <header class="vp-nav">
      <BrandLogo />

      <div class="vp-nav-right">
        <nav class="vp-nav-links" aria-label="顶部导航">
          <a
            v-for="item in TOP_NAV"
            :key="item.link"
            :href="withBase(item.link)"
            :class="{ 'is-active': item.link === '/' }"
          >{{ item.text }}</a>
        </nav>

        <div class="workbench-controls">
          <div
            class="switch-wrapper"
            title="点击切换：规整网格模式 / 自由拼贴模式"
            @click="toggleMode"
          >
            <div class="switch-label">
              <span>{{ modeLabel }}</span>
              <span class="mode-sub">{{ modeSub }}</span>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="String(isCollageMode)"
              class="vp-cyber-switch"
            >
              <span class="track-icon icon-collage">自由</span>
              <span class="track-icon icon-grid">规整</span>
              <span class="switch-thumb"></span>
            </button>
          </div>

          <button
            type="button"
            class="btn-reset"
            title="重置卡片位置并回到规整网格排列"
            @click="resetDesk"
          >
            <span>↺</span>
            <span>复位桌面</span>
          </button>
        </div>
      </div>
    </header>

    <main class="stage-shell">
      <AcrylicSidebar current-path="/" />

      <div class="stage-container">
        <div class="stage-statusbar">
          <div class="status-left">
            <span class="status-dot"></span>
            <span><strong>SYSTEM READY</strong> // {{ statusHint }}</span>
          </div>
          <div class="status-right">
            <span>ACTIVE_MODULE: {{ activeCard }}</span>
            <span>SURFACE: MILKY_ACRYLIC_{{ acrylicOpacity }}%</span>
          </div>
        </div>

        <section
          class="collage-board"
          :class="isCollageMode ? 'is-collage-mode' : 'is-grid-mode'"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="endDrag"
          @pointercancel="endDrag"
        >
          <!-- 卡片 01：主视觉档案卡 (Hero) -->
          <article
            class="acrylic-card card-hero"
            :class="{ 'is-dragging': draggingId === 'MOD-01' }"
            data-card-id="MOD-01"
            :style="cardStyle('MOD-01')"
          >
            <span class="corner-mark corner-tl"></span>
            <span class="corner-mark corner-tr"></span>
            <span class="corner-mark corner-bl"></span>
            <span class="corner-mark corner-br"></span>
            <div class="orange-tape">ARCHIVE // 01</div>

            <div class="card-drag-bar">
              <div class="card-index-tag">
                <span class="num-box orange">01</span>
                <span>PRIMARY_DOSSIER // 主视觉模块</span>
              </div>
              <span class="card-coords">
                X:{{ displayCoord('MOD-01', 'x') }} Y:{{ displayCoord('MOD-01', 'y') }}
              </span>
            </div>

            <div class="card-body">
              <div class="hero-eyebrow">WORLDVIEW &amp; RULESET // v0.1.0-ALPHA</div>
              <h1 class="hero-title">2050 TRPG 规则不全书</h1>
              <div class="hero-serif-sub">“ 主打重 RP、轻规则、BD 构筑的都市奇幻 —— PC 在一个巨大的都市里生活与冒险。 ”</div>
              <p class="hero-desc">
                本书中标记为 WIP 的资源表示该内容仍在构建与数值测试中（别问为什么都是 WIP）。
                本规则是主包游玩 TRPG 后突发奇想设计的个人 TRPG 规则，采用双等级系统（生物 10 级 + 职业 10 级）
                共同构建 20 级角色，仅供测试跑团与规则框架搭建使用。
              </p>
              <div class="hero-actions">
                <a :href="withBase('/intro')" class="vp-btn-primary">
                  <span>翻开卷首引言：帷幕之下</span>
                  <span>→</span>
                </a>
                <a :href="withBase('/core/rules')" class="vp-btn-secondary">
                  <span>查阅核心规则</span>
                </a>
              </div>
            </div>
          </article>

          <!-- 卡片 02：档案状态 / 快速索引卡 -->
          <article
            class="acrylic-card card-index"
            :class="{ 'is-dragging': draggingId === 'MOD-02' }"
            data-card-id="MOD-02"
            :style="cardStyle('MOD-02')"
          >
            <span class="corner-mark corner-tl"></span>
            <span class="corner-mark corner-tr"></span>
            <span class="corner-mark corner-bl"></span>
            <span class="corner-mark corner-br"></span>

            <div class="card-drag-bar">
              <div class="card-index-tag">
                <span class="num-box orange">02</span>
                <span>PROLOGUE_GUIDE // 卷首导读与新手向导</span>
              </div>
              <span class="card-coords">
                X:{{ displayCoord('MOD-02', 'x') }} Y:{{ displayCoord('MOD-02', 'y') }}
              </span>
            </div>

            <div class="card-body">
              <h2 class="placeholder-title">
                <span>欢迎来到 2050 // 从帷幕之下开始</span>
              </h2>
              <p class="placeholder-text">
                魔法、超能力与超科技皆为真实，但“真相”永远只存在于官方公关稿件中。初次翻阅本规则书，推荐按以下顺序读起：
              </p>
              <div class="hazard-strip"></div>
              <ul class="placeholder-list">
                <li>
                  <a :href="withBase('/intro')">01. 引言：欢迎来到后真相的帷幕之下</a>
                  <span class="arrow">START HERE →</span>
                </li>
                <li>
                  <a :href="withBase('/truth')">02. 真相：企业、特区政府与帷幕</a>
                  <span class="arrow">WORLDVIEW →</span>
                </li>
                <li>
                  <a :href="withBase('/characters/bio-rules')">03. 种族总览与生物等级（Bio 1-10）</a>
                  <span class="arrow">ANCESTRY →</span>
                </li>
                <li>
                  <a :href="withBase('/classes/overview')">04. 职业总览（Class 1-10）</a>
                  <span class="arrow">CLASSES →</span>
                </li>
              </ul>
            </div>
          </article>

          <!-- 卡片 03：核心系统入口 -->
          <article
            class="acrylic-card card-feature"
            :class="{ 'is-dragging': draggingId === 'MOD-03' }"
            data-card-id="MOD-03"
            :style="cardStyle('MOD-03')"
          >
            <span class="corner-mark corner-tl"></span>
            <span class="corner-mark corner-tr"></span>
            <span class="corner-mark corner-bl"></span>
            <span class="corner-mark corner-br"></span>

            <div class="card-drag-bar">
              <div class="card-index-tag">
                <span class="num-box">03</span>
                <span>SECTION_A // 核心系统</span>
              </div>
              <span class="card-coords">
                X:{{ displayCoord('MOD-03', 'x') }} Y:{{ displayCoord('MOD-03', 'y') }}
              </span>
            </div>

            <div class="card-body">
              <h3 class="placeholder-title">核心系统</h3>
              <p class="placeholder-text">
                按规则书动线编排：规则总纲 → 属性系统 → 技能系统 → 类型系统 → 检定与动作轮 → 动作系统 → 绝技 → 资产与支出 → 影响度与破坏力。
              </p>
              <div class="card-footer-meta">
                <span>DOC_COUNT: 16</span>
                <a :href="withBase('/core/rules')" class="card-link">进入核心系统 →</a>
              </div>
            </div>
          </article>

          <!-- 卡片 04：种族入口 -->
          <article
            class="acrylic-card card-feature"
            :class="{ 'is-dragging': draggingId === 'MOD-04' }"
            data-card-id="MOD-04"
            :style="cardStyle('MOD-04')"
          >
            <span class="corner-mark corner-tl"></span>
            <span class="corner-mark corner-tr"></span>
            <span class="corner-mark corner-bl"></span>
            <span class="corner-mark corner-br"></span>
            <div class="orange-tape">FEATURED</div>

            <div class="card-drag-bar">
              <div class="card-index-tag">
                <span class="num-box orange">04</span>
                <span>SECTION_B // 种族模块</span>
              </div>
              <span class="card-coords">
                X:{{ displayCoord('MOD-04', 'x') }} Y:{{ displayCoord('MOD-04', 'y') }}
              </span>
            </div>

            <div class="card-body">
              <h3 class="placeholder-title">种族（Bio 1-10）</h3>
              <p class="placeholder-text">
                人类（Human）、精灵（Animus）、半神（Demigod）、人形（Android）、第二类恶魔（Type-II Demon）、吸血鬼（Vampire）与魔女（Witch），含变体种族。
              </p>
              <div class="card-footer-meta">
                <span>STATUS: WIP // 7 主种族 + 2 变体</span>
                <a :href="withBase('/characters/bio-rules')" class="card-link">浏览种族总览 →</a>
              </div>
            </div>
          </article>

          <!-- 卡片 05：职业入口 -->
          <article
            class="acrylic-card card-feature"
            :class="{ 'is-dragging': draggingId === 'MOD-05' }"
            data-card-id="MOD-05"
            :style="cardStyle('MOD-05')"
          >
            <span class="corner-mark corner-tl"></span>
            <span class="corner-mark corner-tr"></span>
            <span class="corner-mark corner-bl"></span>
            <span class="corner-mark corner-br"></span>

            <div class="card-drag-bar">
              <div class="card-index-tag">
                <span class="num-box">05</span>
                <span>SECTION_C // 职业模块</span>
              </div>
              <span class="card-coords">
                X:{{ displayCoord('MOD-05', 'x') }} Y:{{ displayCoord('MOD-05', 'y') }}
              </span>
            </div>

            <div class="card-body">
              <h3 class="placeholder-title">职业（Class 1-10）</h3>
              <p class="placeholder-text">
                英雄、格斗家、浪客、枪手、机装、灵修士、魔法少女、炼金术士与四系施法者（法师／术士／超能力者／现实扭曲者）——共 12 项职业构筑模块。
              </p>
              <div class="card-footer-meta">
                <span>STATUS: WIP // 12 个职业</span>
                <a :href="withBase('/classes/overview')" class="card-link">浏览职业总览 →</a>
              </div>
            </div>
          </article>

          <!-- 卡片 06：底部通栏日志与材质浓度实时微调条 -->
          <article
            class="acrylic-card card-footer-dock"
            :class="{ 'is-dragging': draggingId === 'MOD-06' }"
            data-card-id="MOD-06"
            :style="cardStyle('MOD-06')"
          >
            <span class="corner-mark corner-tl"></span>
            <span class="corner-mark corner-tr"></span>
            <span class="corner-mark corner-bl"></span>
            <span class="corner-mark corner-br"></span>

            <div style="flex: 1; min-width: 280px;">
              <div class="card-index-tag" style="margin-bottom: 6px;">
                <span class="num-box">06</span>
                <span style="font-family: var(--font-mono); font-size: 11px;">CHANGELOG &amp; MATERIAL_TUNER // 底部备注栏</span>
              </div>
              <div style="font-size: 13px; color: #3A3937;">
                最近更新：<a :href="withBase('/truth')" class="footer-repo-link">真相：帷幕之下</a>
                与 <a :href="withBase('/intro')" class="footer-repo-link">引言</a> 已全面接入亚克力档案版式 ｜ 项目仓库：
                <a href="https://github.com/Roachu999/2050-TRPG" target="_blank" rel="noreferrer" class="footer-repo-link">github.com/Roachu999/2050-TRPG</a>
                （欢迎提交 Issue 与反馈）
              </div>
            </div>

            <!-- 方便直观测试不同乳白浓度的微调滑块 -->
            <div class="acrylic-tuner">
              <span>乳白亚克力不透明度: <strong>{{ acrylicOpacity }}%</strong></span>
              <input type="range" v-model.number="acrylicOpacity" min="50" max="96" />
            </div>
          </article>
        </section>
      </div>
    </main>
  </div>
</template>
