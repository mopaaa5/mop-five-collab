<script setup>
import { onMounted, ref } from 'vue'
import Icon from './Icon.vue'
import { CONFIG } from '../game/config.js'
const emit = defineEmits(['close'])
const dialog = ref(null)
onMounted(() => dialog.value.showModal())
</script>
<template>
  <dialog ref="dialog" class="paper guide" aria-labelledby="guide-title" @close="emit('close')" @click="event => { if (event.target === dialog) dialog.close() }">
    <div class="guide-inner">
      <div class="eyebrow"><span class="rule"></span> 山行手册</div>
      <button class="icon-button close-guide" autofocus aria-label="关闭手册" @click="dialog.close()"><Icon name="close"/></button>
      <h2 id="guide-title">怎么跑？</h2>
      <dl class="guide-list">
        <div><dt><Icon name="route"/> 换道与跳跃</dt><dd>按 ← / → 或 A / D 换一条道，按 ↑ 或空格跳跃。手机点屏幕下方的方向、跳跃和借火按钮。</dd></div>
        <div><dt><Icon name="wood"/> 拾柴与添油</dt><dd>每捆柴加 {{ CONFIG.woodScore }} 分、添一格剑意；每瓶灯油补 {{ CONFIG.oilHeal }} 点灯火。灯火耗尽，本程结束。</dd></div>
        <div><dt><Icon name="note"/> 当心讨债</dt><dd>躲开滚石、秤砣和讨债手。白欠条在哪条道上滑来，约半秒后手便从那条道伸出。</dd></div>
        <div><dt><Icon name="sword"/> 借火与还债</dt><dd>攒满 {{ CONFIG.maxEnergy }} 格按 Shift 或点「借火」，借来苏拙 {{ CONFIG.dashDuration }} 秒剑意，无敌冲刺并劈障。过后 {{ CONFIG.debtDistance }} 米障碍稍密。</dd></div>
      </dl>
      <button class="primary" @click="dialog.close()">合上手册 <Icon name="return"/></button>
    </div>
  </dialog>
</template>
