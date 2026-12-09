<script setup>
import { createGameSession } from './game/createGameSession.js'
import { useGameSession } from './ui/useGameSession.js'
import GameCanvas from './ui/GameCanvas.vue'
import GameHud from './ui/GameHud.vue'
import StartMenu from './ui/StartMenu.vue'
import ResultScreen from './ui/ResultScreen.vue'
import './ui/theme.css'

const session = createGameSession()
const state = useGameSession(session)
</script>

<template>
  <div class="game-shell" :class="'mode-' + state.mode">
    <GameCanvas :session="session" />
    <div v-if="state.error" class="error-overlay" role="alert">
      <div class="pause-card">
        <h2>山村暂未打开</h2>
        <p>{{ state.error }}</p>
      </div>
    </div>
    <StartMenu
      v-else-if="state.mode === 'menu'"
      :sound="state.sound"
      @start="session.start()"
      @sound="session.toggleSound()"
    />
    <ResultScreen v-else-if="state.mode === 'result'" :state="state" @restart="session.restart()" />
    <GameHud
      v-else
      :state="state"
      @action="session.action()"
      @advance="session.advance()"
      @move="(x, z) => session.setMove(x, z)"
      @pause="session.togglePause()"
      @sound="session.toggleSound()"
    />
  </div>
</template>
