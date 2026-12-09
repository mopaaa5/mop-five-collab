<script setup>
import Icon from './Icon.vue'
defineProps({ hud: { type: Object, required: true } })
defineEmits(['resume'])
</script>
<template>
  <div class="scrim">
    <section class="paper pause-sheet" aria-labelledby="pause-title">
      <div class="eyebrow"><span class="rule"></span> 行程暂停</div>
      <h2 id="pause-title">山间小憩</h2>
      <p>已行 {{ hud.distance }} 米 · 拾柴 {{ hud.wood }} 捆</p>
      <button class="primary" @click="$emit('resume')">继续上山 <Icon name="arrow"/></button>
    </section>
  </div>
</template>
