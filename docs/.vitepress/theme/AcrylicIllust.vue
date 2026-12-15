<script setup>
/**
 * 亚克力机能风插图容器组件 (<Illust />)
 * ---------------------------------------------------------------------------
 * 用法 1（已有图片，放入 docs/public/images/... 即可，自动适配 GitHub Pages base）：
 *   <Illust src="/images/lore/babel.webp" caption="巴别塔与南侧高墙远景" code="FIG.01" ratio="21/9" />
 *
 * 用法 2（尚未绘制，预留构图取景框占位）：
 *   <Illust placeholder caption="角色立绘预留 // 魔法少女·星光" ratio="3/4" width="260px" />
 */
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

const props = defineProps({
  /** 图片路径（相对于 docs/public/，如 /images/classes/hero.webp，也支持外部 https 链接） */
  src: {
    type: String,
    default: ''
  },
  alt: {
    type: String,
    default: ''
  },
  /** 图注说明文字 */
  caption: {
    type: String,
    default: ''
  },
  /** 左下角档案图号标签 */
  code: {
    type: String,
    default: 'FIG // ARCHIVE'
  },
  /** 画幅比例，如 '16/9' | '21/9' | '4/3' | '3/4' | '1/1'，不传则按原图比例自适应 */
  ratio: {
    type: String,
    default: ''
  },
  /** 可选最大宽度，如 '320px' */
  width: {
    type: String,
    default: ''
  },
  /** 排列对齐：'block'（默认通栏）| 'right'（右浮动立绘） */
  align: {
    type: String,
    default: 'block'
  },
  /** 无图时是否显示取景框占位 */
  placeholder: {
    type: Boolean,
    default: false
  }
})

const loadFailed = ref(false)

const resolvedSrc = computed(() => {
  if (!props.src) return ''
  if (/^(https?:)?\/\//i.test(props.src) || props.src.startsWith('data:')) return props.src
  return withBase(props.src.startsWith('/') ? props.src : '/' + props.src)
})

const showImage = computed(() => Boolean(resolvedSrc.value) && !loadFailed.value)
const showPlaceholder = computed(() => !showImage.value && (props.placeholder || Boolean(props.src)))

const frameStyle = computed(() => {
  const style = {}
  if (props.width) style.maxWidth = props.width
  return style
})

const viewportStyle = computed(() => {
  const style = {}
  if (props.ratio) style.aspectRatio = props.ratio
  else if (!showImage.value) style.aspectRatio = '16 / 9'
  return style
})
</script>

<template>
  <figure
    v-if="showImage || showPlaceholder"
    class="acrylic-illust"
    :class="[
      `acrylic-illust--${align}`,
      { 'is-placeholder': !showImage }
    ]"
    :style="frameStyle"
  >
    <div class="acrylic-illust-viewport" :style="viewportStyle">
      <span class="illust-reticle reticle-tl"></span>
      <span class="illust-reticle reticle-tr"></span>
      <span class="illust-reticle reticle-bl"></span>
      <span class="illust-reticle reticle-br"></span>

      <img
        v-if="showImage"
        :src="resolvedSrc"
        :alt="alt || caption || '档案插图'"
        loading="lazy"
        @error="loadFailed = true"
      />

      <div v-else class="acrylic-illust-empty">
        <svg viewBox="0 0 36 36" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
          <circle cx="18" cy="18" r="12" stroke-dasharray="4 3" />
          <line x1="18" y1="3" x2="18" y2="11" />
          <line x1="18" y1="25" x2="18" y2="33" />
          <line x1="3" y1="18" x2="11" y2="18" />
          <line x1="25" y1="18" x2="33" y2="18" />
          <circle cx="18" cy="18" r="2.2" fill="#FC3D21" stroke="none" />
        </svg>
        <span class="illust-empty-code">ARTWORK SLOT // 插图接口预留</span>
        <span v-if="src && loadFailed" class="illust-empty-path">待放入: public{{ src.startsWith('/') ? src : '/' + src }}</span>
      </div>
    </div>

    <figcaption v-if="caption || code" class="acrylic-illust-caption">
      <span class="illust-code">{{ code }}</span>
      <span v-if="caption" class="illust-text">{{ caption }}</span>
    </figcaption>
  </figure>
</template>
