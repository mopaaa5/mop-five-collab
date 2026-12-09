<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
const props = defineProps({ session: { type: Object, required: true } })
const canvas = ref(null)
let observer
onMounted(() => {
  props.session.mount(canvas.value)
  observer = new ResizeObserver(([entry]) => {
    props.session.resize(entry.contentRect.width, entry.contentRect.height)
  })
  observer.observe(canvas.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  props.session.unmount()
})
</script>
<template><canvas ref="canvas" class="game-canvas" aria-label="借火跑酷三维山道"></canvas></template>
