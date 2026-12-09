<script setup>
defineProps({ name: { type: String, required: true }, size: { type: Number, default: 20 } })
const paths = {
  flame: 'M12.5 2c1.5 4.3.4 6.8-1.2 8.7 0-2.7-1.9-4.1-2.8-4.8C8.4 10 4 11.5 4 15.7a8 8 0 0 0 16 0c0-3.4-1.6-6.4-3.7-8.9.3 3.3-.8 4.2-1.6 4.9.6-4.6-.5-7.7-2.2-9.7Z',
  mark: 'M4 17.5 9 9l2.5 4L16 5l5 12.5M4 20h17M9 9l1-5 2.4 3.7',
  book: 'M12 6.3C9.4 4.5 5.8 4.3 2.7 5.1v13c3.4-.9 6.7-.5 9.3 1.3 2.6-1.8 5.9-2.2 9.3-1.3v-13c-3.1-.8-6.7-.6-9.3 1.2Zm0 0v13',
  arrow: 'M4 12h15m-6-6 6 6-6 6', left: 'M19 12H5m6-6-6 6 6 6', up: 'M12 20V4m-6 6 6-6 6 6',
  pause: 'M8 5v14m8-14v14', close: 'm6 6 12 12M18 6 6 18', return: 'M19 5v7a3 3 0 0 1-3 3H5m4-4-4 4 4 4',
  wood: 'm4 13 11-7 4 1-11 7-4-1Zm0 0 .7 4 3.7 1.3L20 11V7M8 14l.4 4.3m1.4-9.1 4.2 1.3.5 4.2M4.8 17l-1.4.9 4.3 1.6 4.4-2.7',
  oil: 'M10 3h4v3l-1 .8v2c3 1.8 5 4.1 5 7.7a6 6 0 0 1-12 0c0-3.6 2-5.9 5-7.7v-2L10 6V3ZM8 16h8',
  note: 'M5 5.5 17.5 3 20 18.5 7 21 5 5.5ZM9 9l5-1m-4.5 4 5-1m-4.5 4 2.5-.5',
  sword: 'm5 19 10-10m-5 1.8 3.2 3.2M13 10l5.5-6.4 2-.9-.9 3-5.4 6M3.5 20.5 5 19',
  route: 'M5 20V6m0 1c5-3 8.5 3 14 0l-2.8 4L19 14c-5.5 3-9-3-14 0',
}
</script>
<template>
  <svg aria-hidden="true" viewBox="0 0 24 24" :width="size" :height="size" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <path :d="paths[name]" />
  </svg>
</template>
