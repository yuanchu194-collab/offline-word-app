<template>
  <view class="recall-card card">
    <view class="recall-main">
      <text class="word-text">{{ word.word }}</text>
      <text class="phonetic-text" v-if="word.phonetic">{{ word.phonetic }}</text>
      <button class="sound-btn" @click="playSound">发音</button>
    </view>

    <view v-if="!isRevealed" class="reveal-area">
      <button class="reveal-btn" @click="revealAnswer">点击看答案</button>
    </view>

    <view v-else class="answer-area">
      <view class="meaning-box">
        <text class="meaning-label">中文释义</text>
        <text class="translation-text">{{ word.translation }}</text>
      </view>

      <view v-if="!result" class="recall-actions">
        <button class="action-btn unknown-btn" @click="handleResult('unknown')">不认识</button>
        <button class="action-btn vague-btn" @click="handleResult('vague')">模糊</button>
        <button class="action-btn known-btn" @click="handleResult('known')">认识</button>
      </view>

      <view v-else class="feedback-area" :class="feedbackClass">
        <text class="feedback-title">{{ feedbackTitle }}</text>
        <text class="feedback-line">正确释义：{{ word.translation }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useLearningStore } from '../stores/learning'
import { speakEnglish } from '../utils/tts'
import type { WordEntry } from '../types/word'
import type { RecallResult } from '../types/study'

const props = defineProps<{
  word: WordEntry
}>()

const emit = defineEmits<{
  (e: 'result', res: RecallResult): void
}>()

const store = useLearningStore()
const isRevealed = ref(false)
const result = ref<RecallResult | null>(null)

const feedbackTitle = computed(() => {
  if (result.value === 'known') return '答对了'
  if (result.value === 'vague') return '已加入加强复习'
  return '已加入重点复习'
})

const feedbackClass = computed(() => {
  if (result.value === 'known') return 'feedback-area--success'
  if (result.value === 'vague') return 'feedback-area--warning'
  return 'feedback-area--neutral'
})

watch(
  () => props.word.id,
  () => {
    isRevealed.value = false
    result.value = null
    if (store.settings.autoPlayWord) {
      setTimeout(() => {
        playSound(false)
      }, 150)
    }
  },
  { immediate: true }
)

function playSound(showError = true) {
  if (!props.word.word) return
  speakEnglish(props.word.word, store.settings, { showError })
}

function revealAnswer() {
  isRevealed.value = true
}

function handleResult(res: RecallResult) {
  if (result.value) return
  result.value = res
  emit('result', res)
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.recall-card {
  margin: 24rpx 28rpx;
  padding: 42rpx 28rpx 32rpx;
  display: flex;
  flex-direction: column;
}

.recall-main {
  text-align: center;
  margin-bottom: 40rpx;
}

.word-text {
  display: block;
  color: $text-primary;
  font-size: 72rpx;
  font-weight: 900;
  line-height: 1.1;
  word-break: break-word;
}

.phonetic-text {
  display: block;
  margin-top: 14rpx;
  color: $text-secondary;
  font-size: 31rpx;
  font-family: monospace;
}

.sound-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 144rpx;
  height: 72rpx;
  margin-top: 24rpx;
  padding: 0 32rpx;
  border-radius: $radius-pill;
  background: $surface-muted;
  color: $text-secondary;
  font-size: 28rpx;
  font-weight: 700;
}

.reveal-area {
  display: flex;
  justify-content: center;
}

.reveal-btn {
  width: 100%;
  min-height: 148rpx;
  border-radius: $radius-lg;
  background: $surface-muted;
  border: 2rpx dashed $border-color;
  color: $text-secondary;
  font-size: 32rpx;
  font-weight: 800;
}

.answer-area {
  border-top: 2rpx solid $border-color;
  padding-top: 30rpx;
}

.meaning-box {
  padding: 24rpx;
  border-radius: $radius-lg;
  background: $surface-muted;
}

.meaning-label {
  display: block;
  color: $text-muted;
  font-size: 24rpx;
  font-weight: 800;
}

.translation-text {
  display: block;
  margin-top: 10rpx;
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 800;
  line-height: 1.5;
}

.recall-actions {
  display: flex;
  gap: 14rpx;
  margin-top: 28rpx;
}

.action-btn {
  flex: 1;
  min-height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 800;
}

.unknown-btn {
  background: $danger-soft;
  color: $danger-color;
}

.vague-btn {
  background: $warning-soft;
  color: #9A5B00;
}

.known-btn {
  background: $success-soft;
  color: $success-strong;
}

.feedback-area {
  margin-top: 24rpx;
  padding: 24rpx;
  border-radius: $radius-lg;
}

.feedback-area--success {
  background: $success-soft;
}

.feedback-area--warning {
  background: $warning-soft;
}

.feedback-area--neutral {
  background: $surface-muted;
}

.feedback-title {
  display: block;
  color: $text-primary;
  font-size: 32rpx;
  font-weight: 900;
}

.feedback-line {
  display: block;
  margin-top: 10rpx;
  color: $text-secondary;
  font-size: 28rpx;
  line-height: 1.45;
}
</style>
