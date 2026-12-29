<script setup lang="ts">
import { ref, computed } from 'vue'
import { withBase } from 'vitepress'

const props = defineProps<{
  title: string
  meta?: string
  file: string
  scriptPath?: string
}>()

const unavailable = ref(false)
const videoSrc = computed(() => withBase(`/local-videos/${props.file}`))
</script>

<template>
  <div class="vault-cinema">
    <div class="vault-cinema-bar">
      <span class="vault-cinema-title"><span class="vault-cinema-dot"></span>{{ title }}</span>
      <span v-if="meta" class="vault-cinema-meta">{{ meta }}</span>
    </div>
    <video
      v-if="!unavailable"
      controls
      preload="metadata"
      :src="videoSrc"
      @error="unavailable = true"
    >
      当前浏览器不支持 video 标签。
    </video>
    <div v-else class="vc-fallback">
      <p class="vc-fb-title">本视频成品（MP4）未随静态站托管，仅在本机开发模式直接流式播放</p>
      <p class="vc-fb-sub">
        为避免二进制大文件膨胀仓库，本仓仅保留轻量的 Drawcast 2.0 白板脚本源码
        <code v-if="scriptPath">{{ scriptPath }}</code>。克隆本仓后可在本地一键重新渲染 1080p 中文配音成片。
      </p>
    </div>
  </div>
</template>

<style scoped>
.vc-fallback {
  padding: 28px 24px;
  text-align: center;
  background: var(--wash);
}

.vc-fb-title {
  margin: 0 0 8px !important;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--ink);
}

.vc-fb-sub {
  margin: 0 auto !important;
  max-width: 44em;
  font-size: 13px;
  line-height: 1.7;
  color: var(--muted);
}
</style>
