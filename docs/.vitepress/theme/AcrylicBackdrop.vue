<script setup>
/**
 * 底层固定背景（亚克力版式共用）
 * ---------------------------------------------------------------------------
 * 64px 战术网格 + 高对比等高线 + 极坐标雷达环 + 3 组通信数据流。
 * 自包含：通信编码的轻微跳动由本组件自己管理并清理。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'

const hexLine = ref('PKT_HEX: 0x7F 0xA4 0x19 0xE0 // ACK_OK')
let hexTimer = null

onMounted(() => {
  const randHex = () =>
    '0x' + Math.floor(Math.random() * 255).toString(16).toUpperCase().padStart(2, '0')
  hexTimer = setInterval(() => {
    hexLine.value = `PKT_HEX: ${randHex()} ${randHex()} ${randHex()} ${randHex()} // ACK_OK`
  }, 2800)
})

onBeforeUnmount(() => {
  if (hexTimer) clearInterval(hexTimer)
})
</script>

<template>
  <div class="bg-layer" aria-hidden="true">
    <div class="bg-grid"></div>

    <svg
      class="bg-svg"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <!-- 1. 高对比度等高线组 (左侧与中下部：碳黑实线 + 信号橙主高程线) -->
      <g fill="none" stroke-linecap="round">
        <path d="M-120,180 C140,120 340,260 480,440 C620,620 520,820 320,940" stroke="#121211" stroke-width="1.2" opacity="0.26"/>
        <path d="M-100,250 C110,190 290,310 410,470 C530,630 440,800 260,920" stroke="#121211" stroke-width="1.2" opacity="0.34"/>
        <path d="M-80,320 C90,260 240,360 340,500 C440,640 360,790 190,900" stroke="#FF4400" stroke-width="2" opacity="0.78"/>
        <path d="M-60,390 C70,340 190,420 270,530 C350,640 280,770 120,870" stroke="#121211" stroke-width="1.5" opacity="0.48"/>
        <path d="M-40,460 C50,420 140,480 190,560 C240,640 190,740 60,820" stroke="#121211" stroke-width="1.2" stroke-dasharray="6 6" opacity="0.45"/>

        <path d="M1050,-60 C1120,120 1320,210 1650,180" stroke="#121211" stroke-width="1.2" opacity="0.28"/>
        <path d="M1140,-60 C1190,90 1360,160 1650,130" stroke="#FF4400" stroke-width="1.8" opacity="0.72"/>
        <path d="M1230,-60 C1270,50 1400,100 1650,80" stroke="#121211" stroke-width="1.2" opacity="0.40"/>
      </g>

      <!-- 等高线高程微标（定位在左右安全留白区，避免被侧边栏边框或滚动条裁切） -->
      <g font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">
        <rect x="40" y="206" width="68" height="15" fill="#FC3D21" />
        <text x="45" y="217" fill="#FFFFFF">ELV +450m</text>
        <text x="42" y="386" fill="#121211" opacity="0.58">ELV +300m</text>
        <text x="1396" y="108" fill="#FC3D21">SECTOR // N-09</text>
      </g>

      <!-- 2. 单座极简战术极坐标雷达环 (透过乳白亚克力卡片边缘可见) -->
      <g transform="translate(1216, 414)">
        <circle cx="0" cy="0" r="240" fill="none" stroke="#121211" stroke-width="1.2" opacity="0.25" />
        <circle cx="0" cy="0" r="170" fill="none" stroke="#121211" stroke-width="1" stroke-dasharray="4 6" opacity="0.35" />
        <circle cx="0" cy="0" r="95" fill="none" stroke="#FF4400" stroke-width="1.5" opacity="0.65" />
        <circle cx="0" cy="0" r="4" fill="#FF4400" />
        <line x1="-265" y1="0" x2="265" y2="0" stroke="#121211" stroke-width="0.9" opacity="0.22" />
        <line x1="0" y1="-265" x2="0" y2="265" stroke="#121211" stroke-width="0.9" opacity="0.22" />
        <circle cx="-62" cy="-48" r="4" fill="#FF4400" />
        <text x="-52" y="-44" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#121211">TGT_2050</text>
      </g>

      <!-- 雷达缓慢旋转扫描线 -->
      <g class="radar-sweep">
        <line x1="1216" y1="414" x2="1456" y2="414" stroke="#FF4400" stroke-width="1.5" opacity="0.55" />
      </g>
    </svg>

    <!-- 3. 三组克制的通信编码数据流 -->
    <div class="telemetry-stream stream-1">
      <div><span class="tag-black">COM.01</span>FREQ // 2050.84 MHz [SYNC]</div>
      <div>{{ hexLine }}</div>
    </div>

    <div class="telemetry-stream stream-2">
      <div><span class="tag-orange">RADAR</span>AZIMUTH: 284.6° // ELEV: +14.2°</div>
      <div>TOPO_DATUM: WGS-2050 // GRID_INTERVAL: 64M</div>
    </div>

    <div class="telemetry-stream stream-3">
      <div><span class="tag-black">SYS.NODE</span>ROACHU999 // 2050-TRPG ARCHIVE</div>
      <div>LATENCY: 04.2ms // BUFFER: NOMINAL</div>
    </div>
  </div>
</template>
