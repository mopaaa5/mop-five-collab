<script setup>
import { computed } from 'vue'
import GameIcon from './GameIcon.vue'
const props = defineProps({ line: { type: Object, required: true } })
defineEmits(['advance'])
const cast = {
  罗婆婆: { mark: '羅', role: '渡口汤摊', color: '#a64c38' },
  陶桂枝: { mark: '陶', role: '杂货铺老板娘', color: '#9b663a' },
  苏拙: { mark: '蘇', role: '山道剑修', color: '#4b7067' },
  陆余年: { mark: '陸', role: '拾薪少年', color: '#60764f' }
}
const portrait = computed(
  () => cast[props.line.speaker] || { mark: '山', role: '', color: '#616956' }
)
</script>

<template>
  <div class="dialogue-wrap">
    <button
      class="dialogue-card"
      type="button"
      :aria-label="line.speaker + '：' + line.text + '，继续'"
      @click.stop="$emit('advance')"
    >
      <span class="speaker-stamp" aria-hidden="true" :style="{ backgroundColor: portrait.color }">{{
        portrait.mark
      }}</span>
      <span class="dialogue-content" aria-live="polite">
        <span class="speaker-row"
          ><strong>{{ line.speaker }}</strong
          ><small v-if="portrait.role">{{ portrait.role }}</small></span
        >
        <span class="dialogue-text">{{ line.text }}</span>
      </span>
      <span class="dialogue-next"><span>继续</span><GameIcon name="next" :size="14" /></span>
    </button>
  </div>
</template>
