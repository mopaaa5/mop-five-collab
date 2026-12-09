<script setup>
import GameIcon from './GameIcon.vue'

defineProps({ sound: Boolean })
defineEmits(['start', 'sound'])
</script>

<template>
  <section class="start-screen" aria-labelledby="game-title">
    <header class="start-header">
      <div class="publisher-mark">
        <span class="fire-mark"><GameIcon name="flame" :size="23" /></span>
        <span>山村手记</span>
      </div>
      <button class="quiet-button" type="button" :aria-pressed="sound" @click="$emit('sound')">
        <GameIcon :name="sound ? 'sound' : 'muted'" :size="18" />{{ sound ? '声音开' : '声音关' }}
      </button>
    </header>

    <main class="start-story">
      <div class="chapter-kicker"><span></span>短篇 · 渡口山村</div>
      <div class="title-row">
        <h1 id="game-title">借火问仙</h1>
        <span class="book-seal" aria-hidden="true">拾<br />薪</span>
      </div>
      <h2>碗底的七十文</h2>
      <p>
        扮作拾薪少年陆余年，从一碗热汤起，<br
          class="large-only"
        />在村口与山道之间，走完一笔人情账。
      </p>
      <button type="button" class="action-button start-button" @click="$emit('start')">
        <span>进入山村</span><GameIcon name="arrow" :size="22" />
      </button>
    </main>

    <footer class="control-footer">
      <div class="control-title"><span></span>行走指南<small>走近拾柴，裂纹亮时出剑</small></div>
      <ul class="control-list keyboard-guide">
        <li>
          <span class="key-group"><kbd>WASD</kbd><i>/</i><kbd>↑↓←→</kbd></span
          ><span>移动</span>
        </li>
        <li><kbd>E</kbd><span>交谈 / 继续</span></li>
        <li><kbd>空格</kbd><span>交互 / 劈砍</span></li>
        <li><GameIcon name="mouse" :size="19" /><span>点击人物或秤砣</span></li>
      </ul>
      <ul class="control-list touch-guide">
        <li>左侧摇杆移动</li>
        <li>右侧按钮交互 / 劈砍</li>
        <li>点对白继续</li>
      </ul>
    </footer>
  </section>
</template>
