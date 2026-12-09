<script setup>
import { computed, ref, watch } from 'vue'
import GameIcon from './GameIcon.vue'
import QuestTracker from './QuestTracker.vue'
import DialogueBox from './DialogueBox.vue'
import TouchControls from './TouchControls.vue'

const props = defineProps({ state: { type: Object, required: true } })
const emit = defineEmits(['action', 'advance', 'pause', 'sound', 'move'])
const resumeButton = ref(null)
watch(
  () => props.state.paused,
  (paused) => {
    if (paused) resumeButton.value?.focus({ preventScroll: true })
  },
  { flush: 'post' }
)
const fighting = computed(() => props.state.borrowRemaining > 0 && !props.state.broken)
const cue = computed(() => props.state.prompt || (fighting.value ? '靠近秤砣' : '交互'))
</script>

<template>
  <div class="hud-shell">
    <div :inert="state.paused || undefined" class="hud-body">
      <div class="hud-top">
        <div v-if="!state.cinematic" class="hud-left">
          <div class="location-label">
            <GameIcon name="place" :size="15" />{{ state.location || '渡口山村' }}
          </div>
          <QuestTracker :state="state" />
        </div>
        <div class="hud-tools">
          <button
            class="icon-button"
            type="button"
            :title="state.sound ? '关闭声音' : '开启声音'"
            :aria-label="state.sound ? '关闭声音' : '开启声音'"
            :aria-pressed="state.sound"
            @click="$emit('sound')"
          >
            <GameIcon :name="state.sound ? 'sound' : 'muted'" :size="18" />
          </button>
          <button
            class="icon-button"
            type="button"
            title="暂停游戏"
            aria-label="暂停游戏"
            @click="$emit('pause')"
          >
            <GameIcon name="pause" :size="16" />
          </button>
        </div>
      </div>
      <div
        v-if="fighting && !state.cinematic"
        class="sword-status"
        :class="{ 'sword-ready': state.pulse }"
      >
        <GameIcon name="sword" :size="23" />
        <div>
          <span class="sword-time"
            >借火 <strong>{{ Math.ceil(state.borrowRemaining) }}</strong> 秒</span
          >
          <small>{{ state.pulse ? '裂纹亮了 · 出剑' : '留意裂纹，听下一声剑鸣' }}</small>
        </div>
      </div>
      <div v-if="state.dialogue" class="dialogue-layer">
        <DialogueBox :line="state.dialogue" @advance="$emit('advance')" />
      </div>
      <template v-else-if="!state.cinematic && !state.ending">
        <div class="action-area">
          <p
            v-if="state.hint && state.hint !== state.prompt"
            class="interaction-hint"
            aria-live="polite"
          >
            {{ state.hint }}
          </p>
          <button
            v-if="state.prompt"
            type="button"
            class="interact-button"
            @click.stop="$emit('action')"
          >
            <GameIcon :name="fighting ? 'sword' : 'next'" :size="17" /><span>{{
              state.prompt
            }}</span>
          </button>
        </div>
        <div class="mobile-controls">
          <TouchControls @move="(x, z) => emit('move', x, z)" />
          <button
            type="button"
            class="touch-action"
            :aria-label="cue"
            @click.stop="$emit('action')"
          >
            <GameIcon :name="fighting ? 'sword' : 'next'" :size="22" />{{
              fighting ? '出剑' : '交互'
            }}
          </button>
        </div>
      </template>
    </div>
    <div
      v-if="state.paused"
      class="pause-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-heading"
    >
      <div class="pause-card">
        <GameIcon name="pause" :size="21" />
        <h2 id="pause-heading">稍歇片刻</h2>
        <p>游戏已暂停，借火计时也已停住。</p>
        <button
          type="button"
          class="action-button"
          ref="resumeButton"
          @keydown.tab.prevent
          @click="$emit('pause')"
        >
          继续行路<GameIcon name="arrow" />
        </button>
      </div>
    </div>
  </div>
</template>
