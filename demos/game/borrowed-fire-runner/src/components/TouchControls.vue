<script setup>
import Icon from './Icon.vue'
defineProps({ canBorrow: Boolean })
const emit = defineEmits(['command'])
const groups = [
  [
    { action: 'left', icon: 'left', label: '左换道', text: '左' },
    { action: 'right', icon: 'arrow', label: '右换道', text: '右' },
  ],
  [
    { action: 'jump', icon: 'up', label: '跳跃', text: '跃' },
    { action: 'borrow', icon: 'flame', label: '借火冲刺', text: '借火' },
  ],
]
function onPress(event, action) {
  if (event.button === 0) emit('command', action)
}
function onClick(event, action) {
  // Keyboard and assistive activation have no preceding pointer press.
  if (event.detail === 0) emit('command', action)
}
</script>
<template>
  <nav class="touch-controls" aria-label="触控操作">
    <div v-for="group in groups" :key="group[0].action">
      <button v-for="control in group" :key="control.action"
        :aria-label="control.label" :class="{ 'touch-borrow': control.action === 'borrow' }"
        :disabled="control.action === 'borrow' && !canBorrow"
        @pointerdown="onPress($event, control.action)" @click="onClick($event, control.action)">
        <Icon :name="control.icon"/>{{ control.text }}
      </button>
    </div>
  </nav>
</template>
