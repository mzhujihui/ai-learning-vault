import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import VaultHome from './components/VaultHome.vue'
import ReadingChrome from './components/ReadingChrome.vue'
import QuizCard from './components/QuizCard.vue'
import WordLookup from './components/WordLookup.vue'
import VaultCinema from './components/VaultCinema.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => h(ReadingChrome),
      'layout-bottom': () => h(WordLookup),
    })
  },
  enhanceApp({ app }) {
    app.component('VaultHome', VaultHome)
    app.component('QuizCard', QuizCard)
    app.component('VaultCinema', VaultCinema)
  },
} satisfies Theme
