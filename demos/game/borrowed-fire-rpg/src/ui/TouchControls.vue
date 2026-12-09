<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
const emit = defineEmits(['move'])
const active = ref(null)
const stick = ref({ x: 0, y: 0 })
const thumbStyle = computed(() => ({
  transform: 'translate(' + stick.value.x + 'px,' + stick.value.y + 'px)'
}))
function move(event) {
  if (active.value !== event.pointerId) return
  const rect = event.currentTarget.getBoundingClientRect()
  const radius = rect.width * 0.32
  const dx = event.clientX - rect.left - rect.width / 2
  const dy = event.clientY - rect.top - rect.height / 2
  const scale = Math.max(1, Math.hypot(dx, dy) / radius)
  stick.value = { x: dx / scale, y: dy / scale }
  emit('move', stick.value.x / radius, stick.value.y / radius)
}
function press(event) {
  if (active.value !== null) return
  active.value = event.pointerId
  event.currentTarget.setPointerCapture(event.pointerId)
  move(event)
}
function release(event) {
  if (event && active.value !== event.pointerId) return
  active.value = null
  stick.value = { x: 0, y: 0 }
  emit('move', 0, 0)
}
onBeforeUnmount(() => release())
</script>

<template>
  <div
    class="touch-stick"
    role="group"
    aria-label="触摸移动摇杆"
    @pointerdown.prevent="press"
    @pointermove.prevent="move"
    @pointerup="release"
    @pointercancel="release"
    @lostpointercapture="release"
  >
    <i class="stick-arrow up">▴</i><i class="stick-arrow down">▾</i>
    <i class="stick-arrow left">◂</i><i class="stick-arrow right">▸</i>
    <span class="stick-thumb" :style="thumbStyle"></span>
  </div>
</template>
