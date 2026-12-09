<script setup>
import Icon from './Icon.vue'
defineProps({ disabled: Boolean })
defineEmits(['start'])
</script>
<template>
  <section class="cover" aria-labelledby="game-title">
    <div class="eyebrow"><span class="rule"></span> 三道山行 · 无尽跑酷</div>
    <h1 id="game-title">借火<span>跑酷</span></h1>
    <p class="cover-copy">提一盏灯，走一程山路。<br>拾柴攒剑意，借苏拙一剑，劈开前路。</p>
    <button class="primary" :disabled="disabled" @click="$emit('start')"><Icon name="flame" :size="21"/> 提灯上山 <Icon name="arrow" :size="23"/></button>
    <div class="cover-hint desktop-only"><kbd>Enter</kbd> 开始行程</div>
  </section>
</template>
