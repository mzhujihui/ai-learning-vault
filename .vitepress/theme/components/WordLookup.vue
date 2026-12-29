<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

interface LookupResult {
  phonetic: string
  zh: string
  audioUrl: string
  loading: boolean
}

// 常见缩写读音修正（避免系统 TTS 把技术缩写按普通英文硬拼）
const ACRONYM_SPEAK: Record<string, string> = {
  pcie: 'P C I E',
  vram: 'V RAM',
  hbm: 'H B M',
  ttft: 'T T F T',
  tpot: 'T P O T',
  sdui: 'S D U I',
  a2ui: 'A 2 U I',
  mcp: 'M C P',
  rag: 'R A G',
  rlhf: 'R L H F',
  rlvr: 'R L V R',
  sft: 'S F T',
  llm: 'L L M',
  oom: 'O O M',
  alu: 'A L U',
  soc: 'S O C',
  ann: 'A N N',
  simd: 'sim dee',
  cuda: 'koo dah',
}

const visible = ref(false)
const word = ref('')
const pos = ref({ x: 0, y: 0, below: false })
const speaking = ref<'normal' | 'slow' | null>(null)
const info = ref<LookupResult>({ phonetic: '', zh: '', audioUrl: '', loading: false })

const cardRef = ref<HTMLElement | null>(null)
const cache = new Map<string, Omit<LookupResult, 'loading'>>()
let abortCtrl: AbortController | null = null
let activeAudio: HTMLAudioElement | null = null

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  const preferred = ['Samantha', 'Ava', 'Allison', 'Alex', 'Google US English']
  for (const name of preferred) {
    const hit = voices.find((v) => v.name.includes(name) && v.lang.toLowerCase().startsWith('en'))
    if (hit) return hit
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  )
}

function normalizeSpeakText(raw: string): string {
  const key = raw.trim().toLowerCase()
  if (ACRONYM_SPEAK[key]) return ACRONYM_SPEAK[key]
  return raw
    .split(/\s+/)
    .map((tok) => ACRONYM_SPEAK[tok.toLowerCase()] || tok)
    .join(' ')
}

function stopAudio() {
  if (activeAudio) {
    activeAudio.pause()
    activeAudio = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  speaking.value = null
}

function speak(mode: 'normal' | 'slow') {
  if (!word.value) return
  stopAudio()
  speaking.value = mode

  // 正常语速且词典自带真人音频时优先播放，慢读统一走本地 Web Speech 保证 0.68x 清晰慢速
  if (mode === 'normal' && info.value.audioUrl) {
    const audio = new Audio(info.value.audioUrl)
    activeAudio = audio
    audio.onended = () => {
      if (activeAudio === audio) speaking.value = null
    }
    audio.onerror = () => {
      if (activeAudio === audio) speakViaSynthesis(mode)
    }
    audio.play().catch(() => speakViaSynthesis(mode))
    return
  }
  speakViaSynthesis(mode)
}

function speakViaSynthesis(mode: 'normal' | 'slow') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    speaking.value = null
    return
  }
  const utter = new SpeechSynthesisUtterance(normalizeSpeakText(word.value))
  utter.lang = 'en-US'
  utter.rate = mode === 'slow' ? 0.68 : 0.96
  const voice = pickEnglishVoice()
  if (voice) utter.voice = voice
  utter.onend = () => {
    speaking.value = null
  }
  utter.onerror = () => {
    speaking.value = null
  }
  window.speechSynthesis.speak(utter)
}

async function fetchLookup(text: string) {
  const key = text.toLowerCase()
  const cached = cache.get(key)
  if (cached) {
    info.value = { ...cached, loading: false }
    return
  }

  if (abortCtrl) abortCtrl.abort()
  abortCtrl = new AbortController()
  const { signal } = abortCtrl
  const timer = window.setTimeout(() => abortCtrl?.abort(), 4500)

  info.value = { phonetic: '', zh: '', audioUrl: '', loading: true }
  const isSingleWord = /^[A-Za-z][A-Za-z-]{1,30}$/.test(text)

  let phonetic = ''
  let audioUrl = ''
  let zh = ''

  const tasks: Promise<void>[] = []

  if (isSingleWord) {
    tasks.push(
      fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`, { signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const entry = Array.isArray(data) ? data[0] : null
          if (!entry) return
          const ph =
            entry.phonetic ||
            (entry.phonetics || []).find((p: any) => p?.text)?.text ||
            ''
          const au =
            (entry.phonetics || []).find((p: any) => p?.audio && p.audio.includes('-us'))?.audio ||
            (entry.phonetics || []).find((p: any) => p?.audio)?.audio ||
            ''
          phonetic = ph
          audioUrl = au
        })
        .catch(() => {})
    )
  }

  tasks.push(
    fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&dt=bd&q=${encodeURIComponent(text)}`,
      { signal }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!Array.isArray(data)) return
        // 优先取带词性的简洁字典释义（如 "n. 带宽、频宽"），短语回退到直译
        const dict = Array.isArray(data[1]) ? data[1] : []
        if (dict.length > 0) {
          const parts = dict.slice(0, 2).map((row: any) => {
            const posLabel = row[0] ? `${String(row[0]).slice(0, 4)}. ` : ''
            const terms = Array.isArray(row[1]) ? row[1].slice(0, 3).join('、') : ''
            return terms ? `${posLabel}${terms}` : ''
          }).filter(Boolean)
          if (parts.length) {
            zh = parts.join('；')
            return
          }
        }
        const trans = Array.isArray(data[0])
          ? data[0].map((seg: any) => seg?.[0] || '').join('').trim()
          : ''
        if (trans && trans.toLowerCase() !== key) {
          zh = trans
        }
      })
      .catch(() => {})
  )

  await Promise.allSettled(tasks)
  window.clearTimeout(timer)
  if (signal.aborted) return

  const resolved = { phonetic, zh, audioUrl }
  cache.set(key, resolved)
  info.value = { ...resolved, loading: false }
}

function hide() {
  if (!visible.value) return
  visible.value = false
  stopAudio()
  if (abortCtrl) {
    abortCtrl.abort()
    abortCtrl = null
  }
}

function handleSelection(ev: MouseEvent) {
  // 点击浮卡自身时不触发重定位或隐藏
  if (cardRef.value && ev.target instanceof Node && cardRef.value.contains(ev.target)) {
    return
  }

  const targetEl = ev.target instanceof HTMLElement ? ev.target : null
  if (targetEl && (targetEl.closest('input, textarea, pre, code.vp-code, .DocSearch'))) {
    hide()
    return
  }

  window.setTimeout(() => {
    const sel = window.getSelection()
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      hide()
      return
    }
    const raw = sel.toString().trim().replace(/\s+/g, ' ')
    // 仅响应 2~45 字符的纯英文单词/技术短语（至少含 2 个英文字母，避免中文或长段复制乱弹）
    if (
      raw.length < 2 ||
      raw.length > 45 ||
      !/^[A-Za-z][A-Za-z0-9\s\-/'().]*$/.test(raw) ||
      (raw.match(/[A-Za-z]/g) || []).length < 2 ||
      raw.split(' ').length > 4
    ) {
      hide()
      return
    }

    const rect = sel.getRangeAt(0).getBoundingClientRect()
    if (rect.width === 0 && rect.height === 0) {
      hide()
      return
    }

    const cardWidth = 280
    const margin = 16
    const centerX = rect.left + rect.width / 2
    const clampedX = Math.min(
      Math.max(centerX, cardWidth / 2 + margin),
      window.innerWidth - cardWidth / 2 - margin
    )
    const showBelow = rect.top < 140
    const y = showBelow ? rect.bottom + 10 : rect.top - 10

    word.value = raw
    pos.value = { x: clampedX, y, below: showBelow }
    visible.value = true
    fetchLookup(raw)
  }, 15)
}

function handleKeydown(ev: KeyboardEvent) {
  if (ev.key === 'Escape') hide()
}

function handleScroll() {
  if (visible.value) hide()
}

onMounted(() => {
  // 预热 macOS 语音列表
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.getVoices()
  }
  document.addEventListener('mouseup', handleSelection)
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  stopAudio()
  document.removeEventListener('mouseup', handleSelection)
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="wl-fade">
      <div
        v-if="visible"
        ref="cardRef"
        class="wl-card"
        :class="{ 'is-below': pos.below }"
        :style="{ left: pos.x + 'px', top: pos.y + 'px' }"
        role="dialog"
        aria-label="英语划词朗读与释义"
        @mousedown.prevent
      >
        <div class="wl-head">
          <span class="wl-word">{{ word }}</span>
          <span v-if="info.phonetic" class="wl-ipa">{{ info.phonetic }}</span>
        </div>

        <p v-if="info.loading" class="wl-zh is-muted">查询音标与释义…</p>
        <p v-else-if="info.zh" class="wl-zh">{{ info.zh }}</p>

        <div class="wl-actions">
          <button
            type="button"
            class="wl-btn wl-btn-primary"
            :class="{ 'is-speaking': speaking === 'normal' }"
            @click="speak('normal')"
          >
            <span class="wl-icon" aria-hidden="true">🔊</span>
            <span>朗读</span>
          </button>
          <button
            type="button"
            class="wl-btn"
            :class="{ 'is-speaking': speaking === 'slow' }"
            @click="speak('slow')"
          >
            <span class="wl-icon" aria-hidden="true">🐢</span>
            <span>0.7x 慢读</span>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.wl-card {
  position: fixed;
  z-index: 120;
  width: 268px;
  transform: translate(-50%, -100%);
  background: var(--paper-elev);
  border: 1px solid var(--keyline);
  border-radius: 11px;
  padding: 12px 14px;
  box-shadow: var(--shadow-hover);
  color: var(--ink);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.wl-card.is-below {
  transform: translate(-50%, 0);
}

.wl-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
  margin-bottom: 6px;
}

.wl-word {
  font-family: var(--vault-serif);
  font-size: 17px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: -0.01em;
}

.wl-ipa {
  font-family: var(--vault-mono);
  font-size: 12px;
  color: var(--copper);
}

.wl-zh {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--body);
}

.wl-zh.is-muted {
  color: var(--muted);
  font-size: 12.5px;
}

.wl-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wl-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 600;
  padding: 5px 11px;
  border-radius: 7px;
  border: 1px solid var(--rule);
  background: var(--wash);
  color: var(--ink);
  cursor: pointer;
  transition: all 0.18s var(--vault-ease);
}

.wl-btn:hover {
  border-color: var(--copper);
  color: var(--copper);
  background: var(--copper-tint);
}

.wl-btn-primary {
  background: var(--copper-soft);
  border-color: transparent;
  color: var(--copper);
}

.wl-btn-primary:hover,
.wl-btn.is-speaking {
  background: var(--copper);
  color: #fbf9f4;
  border-color: var(--copper);
}

.wl-btn.is-speaking .wl-icon {
  animation: wl-pulse 0.85s ease-in-out infinite;
}

@keyframes wl-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}

.wl-fade-enter-active,
.wl-fade-leave-active {
  transition: opacity 0.14s ease, transform 0.14s var(--vault-ease);
}

.wl-fade-enter-from,
.wl-fade-leave-to {
  opacity: 0;
}
</style>
