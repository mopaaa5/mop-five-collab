<script setup>
import { computed } from 'vue'
import GameIcon from './GameIcon.vue'
const props = defineProps({ state: { type: Object, required: true } })
defineEmits(['restart'])
const duration = computed(() => {
  const s = Math.max(0, Math.floor(props.state.elapsed))
  return Math.floor(s / 60) + ' 分 ' + String(s % 60).padStart(2, '0') + ' 秒'
})
</script>

<template>
  <section class="result-screen" aria-labelledby="result-heading">
    <article class="ledger-sheet">
      <div class="ledger-heading">
        <GameIcon name="book" :size="19" /><span>渡口汤摊 · 账簿</span>
      </div>
      <div class="ledger-debt"><span>旧欠</span><s>七十文</s><b class="cleared-stamp">清讫</b></div>
      <h1 id="result-heading">七十文欠账已清</h1>
      <dl class="ledger-stats">
        <div>
          <dt><GameIcon name="time" :size="16" />本局用时</dt>
          <dd>{{ duration }}</dd>
        </div>
        <div>
          <dt><GameIcon name="wood" :size="17" />累计拾柴</dt>
          <dd>{{ state.woodCount }} <small>捆</small></dd>
        </div>
      </dl>
      <button type="button" class="action-button restart-button" @click="$emit('restart')">
        <GameIcon name="restart" :size="18" />重新开始
      </button>
    </article>
  </section>
</template>
