<script setup>
defineProps({ name: { type: String, required: true }, size: { type: Number, default: 20 } })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <g v-if="name === 'flame'">
      <path
        d="M12.9 2.6c1.1 4.7-1.8 5.9-2.9 8.8-1-.8-1.4-2-1.3-3.3-2.2 2.2-4.1 4.8-4.1 7.5a7.4 7.4 0 0 0 14.8-.2c0-3.1-1.7-5.7-3.6-7.6.4 1.5.2 3-.9 4.1.3-3.8-.4-6.7-2-9.3Z"
      />
      <path d="M11.9 14.4c-.5 1.7-2.2 2.8-2.2 4.3a2.5 2.5 0 1 0 5-.1c0-1.5-1.2-2.9-2.8-4.2Z" />
    </g>
    <g v-else-if="name === 'sound' || name === 'muted'">
      <path d="M3 9h4l5-4v14l-5-4H3z" />
      <path v-if="name === 'sound'" d="M15.4 8.3a5.4 5.4 0 0 1 0 7.4m2.7-10.2a9.2 9.2 0 0 1 0 13" />
      <path v-else d="m16 9 5 6m0-6-5 6" />
    </g>
    <path v-else-if="name === 'arrow'" d="M3 12h17m-6-6 6 6-6 6" />
    <path v-else-if="name === 'next'" d="m8 5 7 7-7 7" />
    <path v-else-if="name === 'pause'" d="M8 5v14m8-14v14" stroke-width="3" />
    <g v-else-if="name === 'place'">
      <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z" />
      <circle cx="12" cy="10" r="2" />
    </g>
    <g v-else-if="name === 'wood'">
      <path
        d="m3.8 14.8 11.6-9.2c1.3-1 3.9 1.9 2.6 3l-11 9.8m.5 1.1 12.2-8.8c1.3-1 .1-3.3-1.4-3.7m-14.6 8.7c-1.8 1.7.5 4.8 2.4 3.3l1.4-1m2.4-8.6 5 5.8"
      />
    </g>
    <g v-else-if="name === 'paper'">
      <path d="M6 3h13v18l-3-1.7-3 1.7-3-1.7L6 21V3Zm3.5 5h6m-6 4h6" />
    </g>
    <g v-else-if="name === 'sword'">
      <path d="m4 20 5-5m-3-3 6 6m-4.5-5L18 3l3-.5-.6 3.4L10 16.6" />
    </g>
    <g v-else-if="name === 'mouse'">
      <rect x="5.8" y="2" width="12.4" height="20" rx="6.1" />
      <path d="M12 3v7M6 11h12" />
    </g>
    <g v-else-if="name === 'time'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 6.5V12l3.6 2.4" />
    </g>
    <g v-else-if="name === 'restart'">
      <path d="M4.3 10a8 8 0 1 1 .7 6m-.7-12v6h6" />
    </g>
    <g v-else-if="name === 'book'">
      <path
        d="M3.5 4.5c3.1-.8 5.9-.4 8.5 1.3 2.6-1.7 5.4-2.1 8.5-1.3v14.2c-3.3-.6-6-.2-8.5 1.3-2.5-1.5-5.2-1.9-8.5-1.3V4.5Zm8.5 1.3V20"
      />
    </g>
  </svg>
</template>
