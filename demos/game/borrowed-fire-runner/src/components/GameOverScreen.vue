<script setup>
import Icon from './Icon.vue'
defineProps({ hud: { type: Object, required: true } })
defineEmits(['restart'])
</script>
<template>
  <div class="scrim">
    <section class="paper result" aria-labelledby="over-title">
      <div class="eyebrow"><span class="rule"></span> 山行结算</div>
      <h2 id="over-title">灯尽，歇脚。</h2>
      <div class="ledger">
        <div><span>山行距离</span><b>{{ hud.distance }} <small>米</small></b></div>
        <div><span>拾得柴薪</span><b>{{ hud.wood }} <small>捆</small></b></div>
        <div><span>得分</span><b>{{ hud.score }} <small>分</small></b></div>
      </div>
      <button class="primary" @click="$emit('restart')"><Icon name="flame"/> 再跑一程 <Icon name="arrow"/></button>
    </section>
  </div>
</template>
