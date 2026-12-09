<script setup>
import { ref } from 'vue'
import GameCanvas from './components/GameCanvas.vue'
import Hud from './components/Hud.vue'
import StartScreen from './components/StartScreen.vue'
import PauseScreen from './components/PauseScreen.vue'
import GameOverScreen from './components/GameOverScreen.vue'
import TouchControls from './components/TouchControls.vue'
import GuideDialog from './components/GuideDialog.vue'
import Icon from './components/Icon.vue'
import { useGameSession } from './components/useGameSession.js'

const session = useGameSession()
const { hud, error, dispatch } = session
const guideOpen = ref(false)
let resumeAfterGuide = false

function openGuide() {
  resumeAfterGuide = hud.value.mode === 'running'
  if (resumeAfterGuide) dispatch('pause')
  session.blockInput(true)
  guideOpen.value = true
}
function closeGuide() {
  guideOpen.value = false
  session.blockInput(false)
  if (resumeAfterGuide && !document.hidden) dispatch('resume')
  resumeAfterGuide = false
}
</script>
<template>
  <main class="stage" :class="'mode-' + hud.mode">
    <GameCanvas :session="session"/>
    <div v-if="hud.mode === 'ready'" class="cover-wash" aria-hidden="true"></div>
    <header class="mast">
      <div class="brand"><span class="brand-mark"><Icon name="mark" :size="28"/></span><span class="brand-name">借火问仙</span><span class="brand-divider"></span><span class="brand-type">山行录</span></div>
      <nav class="top-actions" aria-label="游戏菜单">
        <button v-if="hud.mode === 'running'" class="top-button" @click="dispatch('pause')"><Icon name="pause" :size="16"/><span>暂停</span></button>
        <button class="top-button" @click="openGuide"><Icon name="book" :size="18"/><span>玩法手册</span></button>
      </nav>
    </header>
    <StartScreen v-if="hud.mode === 'ready'" :disabled="Boolean(error)" @start="dispatch('start')"/>
    <div v-if="error" class="error-message" role="alert">{{ error }}</div>
    <template v-if="hud.mode === 'running' || hud.mode === 'paused'">
      <Hud :hud="hud" @borrow="dispatch('borrow')"/>
      <TouchControls v-if="hud.mode === 'running'" :can-borrow="hud.energy === hud.maxEnergy && hud.dash === 0" @command="dispatch"/>
    </template>
    <PauseScreen v-if="hud.mode === 'paused' && !guideOpen" :hud="hud" @resume="dispatch('resume')"/>
    <GameOverScreen v-if="hud.mode === 'over'" :hud="hud" @restart="dispatch('restart')"/>
    <footer v-if="hud.mode === 'ready' || hud.mode === 'running'" class="controls-strip desktop-only">
      <span><kbd>←</kbd><kbd>→</kbd><i>/</i><kbd>A</kbd><kbd>D</kbd> 换道</span>
      <span><kbd>↑</kbd><i>/</i><kbd>Space</kbd> 跳跃</span>
      <span><kbd>Shift</kbd> 借火</span>
      <span><kbd>Esc</kbd> 暂停</span>
    </footer>
    <GuideDialog v-if="guideOpen" @close="closeGuide"/>
  </main>
</template>
