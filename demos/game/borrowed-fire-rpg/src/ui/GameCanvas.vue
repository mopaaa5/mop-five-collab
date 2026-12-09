<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ session: { type: Object, required: true } })
const canvas = ref(null)
onMounted(() => props.session.attach(canvas.value))
onBeforeUnmount(() => props.session.detach())
</script>

<template>
  <canvas
    ref="canvas"
    class="world-canvas"
    tabindex="0"
    aria-label="渡口山村三维场景，使用方向键移动，靠近人物按 E 交谈"
  ></canvas>
</template>
