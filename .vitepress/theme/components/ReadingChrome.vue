<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useData } from 'vitepress'

const { frontmatter } = useData()
const progress = ref(0)
const isZen = ref(false)

const formattedDate = computed(() => {
  const raw = frontmatter.value.date
  if (!raw) return ''
  if (raw instanceof Date) return raw.toISOString().slice(0, 10)
  return String(raw).slice(0, 10)
})

function updateProgress() {
  const doc = document.documentElement
  const scrollTop = window.scrollY || doc.scrollTop
  const max = doc.scrollHeight - window.innerHeight
  progress.value = max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0
}

function toggleZen() {
  isZen.value = !isZen.value
  document.documentElement.classList.toggle('vault-zen', isZen.value)
}

function onKeydown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement)?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) return
  if (e.key === 'z' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    toggleZen()
  }
}

onMounted(() => {
  updateProgress()
  window.addEventListener('scroll', updateProgress, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateProgress)
  window.removeEventListener('keydown', onKeydown)
  document.documentElement.classList.remove('vault-zen')
})
</script>

<template>
  <!-- 顶部极细古铜阅读进度条 -->
  <div class="vr-progress-wrap" aria-hidden="true">
    <div class="vr-progress-bar" :style="{ width: progress + '%' }"></div>
  </div>

  <!-- 文章顶部书房元信息与专注切换条 -->
  <div v-if="frontmatter.layout !== 'home' && frontmatter.stage" class="vr-doc-meta">
    <div class="vr-meta-left">
      <span class="vr-stage-pill">{{ frontmatter.stage }}</span>
      <span v-if="formattedDate" class="vr-meta-item">{{ formattedDate }}</span>
      <span v-if="frontmatter.readTime" class="vr-meta-item">约 {{ frontmatter.readTime }} 分钟</span>
      <span v-if="frontmatter.hasVideo" class="vr-meta-video">🎬 含 1080p 白板视频</span>
    </div>
    <button
      class="vr-zen-btn"
      :class="{ active: isZen }"
      type="button"
      title="快捷键 Z 切换专注单栏阅读"
      @click="toggleZen"
    >
      {{ isZen ? '退出专注 (Z)' : '专注阅读 (Z)' }}
    </button>
  </div>
</template>

<style scoped>
.vr-progress-wrap {
  position: fixed;
  top: var(--vp-nav-height, 64px);
  left: 0;
  right: 0;
  height: 2px;
  z-index: 40;
  pointer-events: none;
  background: transparent;
}

.vr-progress-bar {
  height: 100%;
  background: var(--copper);
  transition: width 0.08s linear;
}

.vr-doc-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  padding-bottom: 16px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--rule);
  font-size: 13px;
}

.vr-meta-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
}

.vr-stage-pill {
  font-family: var(--vault-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--copper);
  background: var(--copper-soft);
  padding: 2px 10px;
  border-radius: 99px;
}

.vr-meta-item {
  font-family: var(--vault-mono);
  font-size: 12px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.vr-meta-video {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
  background: var(--wash);
  border: 1px solid var(--rule);
  padding: 2px 9px;
  border-radius: 99px;
}

.vr-zen-btn {
  font-family: var(--vault-mono);
  font-size: 12px;
  color: var(--muted);
  background: var(--wash);
  border: 1px solid var(--rule);
  border-radius: 6px;
  padding: 4px 11px;
  cursor: pointer;
  transition: all 0.2s var(--vault-ease);
}

.vr-zen-btn:hover,
.vr-zen-btn.active {
  color: var(--copper);
  border-color: var(--copper);
  background: var(--copper-tint);
}
</style>
