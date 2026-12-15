import { defineConfig } from 'vitepress'

export default defineConfig({
  // GitHub Pages 子路径部署（https://<user>.github.io/2050-TRPG/）
  base: '/2050-TRPG/',
  lang: 'zh-CN',
  appearance: false,
  title: '2050 TRPG 规则不全书',
  description: '都市奇幻 TRPG 规则框架 —— 双等级系统（生物 10 级 + 职业 10 级）共同构建 20 级角色',

  vite: {
    server: {
      watch: {
        ignored: [
          /\.tmpdir[\\/]/, // 原子保存的临时目录，如 .Hero.md.<pid>.<uuid>.tmpdir
          /\.tmp$/,
          (p) => {
            const norm = String(p).replace(/\\/g, '/')
            if (!/\.[^/]+$/.test(norm)) return false // 目录仍需监视（递归遍历）
            return !/\.(md|mdx|vue|js|cjs|mjs|ts|tsx|jsx|css|scss|sass|less|html|json|ya?ml|txt|png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|eot)$/i.test(norm)
          }
        ]
      }
    }
  }
})
