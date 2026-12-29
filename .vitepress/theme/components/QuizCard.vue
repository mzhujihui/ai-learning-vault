<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  number?: string
  question: string
}>()

const revealed = ref(false)
</script>

<template>
  <div class="vq-card">
    <div class="vq-head">
      <span class="vq-tag">自测检验 {{ number || '' }}</span>
      <p class="vq-q">{{ question }}</p>
    </div>
    <div class="vq-actions">
      <button type="button" class="vq-btn" @click="revealed = !revealed">
        {{ revealed ? '收起参考思路' : '先自己想 5 秒，点此核对答案 →' }}
      </button>
    </div>
    <div v-if="revealed" class="vq-answer">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.vq-card {
  margin: 18px 0;
  border: 1px solid var(--rule);
  border-radius: 12px;
  background: var(--paper-elev);
  padding: 18px 20px;
  box-shadow: var(--shadow-card);
}

.vq-tag {
  display: inline-block;
  font-family: var(--vault-mono);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--copper);
  background: var(--copper-soft);
  padding: 2px 9px;
  border-radius: 99px;
  margin-bottom: 10px;
}

.vq-q {
  margin: 0 !important;
  font-size: 15.5px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.72;
}

.vq-actions {
  margin-top: 14px;
}

.vq-btn {
  font-size: 13px;
  font-weight: 600;
  color: var(--copper);
  background: var(--copper-tint);
  border: 1px solid var(--copper-soft);
  border-radius: 8px;
  padding: 6px 14px;
  cursor: pointer;
  transition: all 0.2s var(--vault-ease);
}

.vq-btn:hover {
  background: var(--copper);
  color: #fbf9f4;
  border-color: var(--copper);
}

.vq-answer {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed var(--rule);
  font-size: 14.5px;
  line-height: 1.8;
  color: var(--body);
}

.vq-answer :deep(p:first-child) {
  margin-top: 0;
}

.vq-answer :deep(p:last-child) {
  margin-bottom: 0;
}
</style>
