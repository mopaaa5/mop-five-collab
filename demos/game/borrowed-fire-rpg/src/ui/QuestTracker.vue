<script setup>
import GameIcon from './GameIcon.vue'
import { DEBT_LABEL } from '../quests/questDefinitions.js'
defineProps({ state: { type: Object, required: true } })
</script>

<template>
  <aside class="quest-card" aria-label="主线任务">
    <div class="quest-heading"><GameIcon name="book" :size="16" />主线任务</div>
    <p class="quest-target" aria-live="polite">{{ state.objective }}</p>
    <div class="quest-resources">
      <div class="wood-counter">
        <GameIcon name="wood" :size="18" /><span>拾柴</span><strong>{{ state.woodCount }}</strong
        ><span class="goal">/ {{ state.woodGoal }}</span>
      </div>
      <div class="wood-ticks" aria-hidden="true">
        <span
          v-for="step in state.woodGoal"
          :key="step"
          :class="{ filled: step <= state.woodCount }"
        ></span>
      </div>
    </div>
    <div v-if="state.debt" class="debt-entry">
      <GameIcon name="paper" :size="15" />{{ DEBT_LABEL }}
    </div>
  </aside>
</template>
