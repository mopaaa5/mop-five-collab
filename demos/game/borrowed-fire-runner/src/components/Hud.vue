<script setup>
import Icon from './Icon.vue'
defineProps({ hud: { type: Object, required: true } })
defineEmits(['borrow'])
</script>
<template>
  <section class="hud" aria-label="行程状态">
    <div class="vitals">
      <div class="meter-line"><Icon name="flame"/><b>灯火</b><span class="track" role="meter" aria-label="灯火值" :aria-valuenow="hud.hp" :aria-valuemax="hud.maxHp" aria-valuemin="0"><i :style="{width: 100 * hud.hp / hud.maxHp + '%'}"></i></span><strong>{{ hud.hp }}</strong></div>
      <button class="meter-line energy" :disabled="hud.energy < hud.maxEnergy || hud.dash > 0" @click="$emit('borrow')" aria-label="借火">
        <Icon name="sword"/><b>剑意</b><span class="pips"><i v-for="n in hud.maxEnergy" :key="n" :class="{full:n <= hud.energy}"></i></span><strong>{{ hud.energy }}/{{ hud.maxEnergy }}</strong>
      </button>
    </div>
    <div class="run-stats"><div><strong>{{ hud.distance }}<small> m</small></strong><span>山行距离</span></div><div><strong>{{ hud.wood }}<small> 捆</small></strong><span>拾得柴薪</span></div><div class="points"><strong>{{ hud.score }}</strong><span>分数</span></div></div>
    <div v-if="hud.dash > 0" class="phase-chip dash"><Icon name="sword"/> 苏拙剑意 · {{ Math.ceil(hud.dash) }} 秒</div>
    <div v-else-if="hud.debt > 0" class="phase-chip debt"><Icon name="note"/> 还债路 · 余 {{ Math.ceil(hud.debt) }} 米</div>
    <div v-else-if="hud.energy === hud.maxEnergy" class="phase-chip"><Icon name="flame"/> 剑意已满 · 可借火</div>
  </section>
</template>
