<template>
  <view class="spelling-card-wrapper">
    <view class="spelling-card card">
      <view class="spelling-card__main">
        <text class="translation">{{ word.translation }}</text>
        <text class="phonetic" v-if="word.phonetic">{{ word.phonetic }}</text>
      </view>

      <view class="spelling-card__input-section">
        <LetterBoxes
          :modelValue="userInput"
          @update:modelValue="handleInput"
          :length="word.word.length"
          :status="status"
          :hint="hints"
          @confirm="submitAnswer"
        />

        <view v-if="status !== 'typing'" class="feedback-area" :class="feedbackClass">
          <text class="feedback-title">{{ feedbackTitle }}</text>
          <text v-if="attemptedInput" class="feedback-line">你的输入：{{ attemptedInput }}</text>
          <text class="feedback-answer">正确答案：{{ word.word }}</text>
        </view>
      </view>

      <view class="spelling-card__toolbar" v-if="status === 'typing'">
        <button class="capsule-btn" @click="playSound">
          <text class="capsule-label">发音</text>
        </button>
        <button class="capsule-btn" @click="useHint">
          <text class="capsule-label">提示</text>
        </button>
        <button class="capsule-btn" @click="clearInput">
          <text class="capsule-label">清空</text>
        </button>
      </view>
    </view>

    <view class="bottom-action-area">
      <view v-if="status === 'typing'" class="split-actions">
        <button class="action-btn secondary-btn" @click="skipSpelling">跳过拼写</button>
        <button class="action-btn primary-btn" @click="submitAnswer">提交答案</button>
      </view>

      <button v-else class="action-btn primary-btn" @click="nextWord">下一个</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import LetterBoxes from './LetterBoxes.vue'
import { useLearningStore } from '../stores/learning'
import { checkSpelling, getHint } from '../utils/spelling'
import { speakEnglish } from '../utils/tts'
import type { WordEntry } from '../types/word'
import type { SpellingStatus } from '../types/spelling'
import type { SpellingResult } from '../types/study'

const props = defineProps<{
  word: WordEntry
}>()

const emit = defineEmits<{
  (e: 'next', result: SpellingResult): void
  (e: 'skip-round'): void
}>()

const store = useLearningStore()
const userInput = ref('')
const attemptedInput = ref('')
const status = ref<SpellingStatus>('typing')
const hintLevel = ref(0)

const hints = computed(() => {
  if (hintLevel.value === 0) return ''
  return getHint(props.word.word, hintLevel.value)
})

const feedbackTitle = computed(() => {
  if (status.value === 'correct') return '答对了'
  if (status.value === 'revealed') return '已加入重点复习'
  return '还差一点'
})

const feedbackClass = computed(() => {
  if (status.value === 'correct') return 'feedback-area--success'
  if (status.value === 'revealed') return 'feedback-area--neutral'
  return 'feedback-area--danger'
})

watch(
  () => props.word.id,
  () => {
    userInput.value = ''
    attemptedInput.value = ''
    status.value = 'typing'
    hintLevel.value = 0
    if (store.settings.autoPlayWord) {
      setTimeout(() => {
        playSound(false)
      }, 150)
    }
  },
  { immediate: true }
)

function handleInput(val: string) {
  userInput.value = val
}

function playSound(showError = true) {
  if (!props.word.word) return
  speakEnglish(props.word.word, store.settings, { showError })
}

function useHint() {
  hintLevel.value++
  if (hintLevel.value > 2) {
    attemptedInput.value = userInput.value.trim()
    status.value = 'revealed'
  }
}

function clearInput() {
  userInput.value = ''
}

function submitAnswer() {
  if (!userInput.value.trim()) return

  attemptedInput.value = userInput.value.trim()
  if (checkSpelling(userInput.value, props.word.word)) {
    status.value = 'correct'
    playSound(false)
  } else {
    status.value = 'wrong'
  }
}

function nextWord() {
  const result: SpellingResult = status.value === 'correct' ? 'correct' : 'wrong'
  emit('next', result)
}

function skipSpelling() {
  emit('skip-round')
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.spelling-card-wrapper {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.spelling-card {
  margin: 24rpx 28rpx;
  padding: 40rpx 28rpx 32rpx;
  display: flex;
  flex-direction: column;
}

.spelling-card__main {
  text-align: center;
  margin-bottom: 36rpx;
}

.translation {
  display: block;
  color: $text-primary;
  font-size: 36rpx;
  font-weight: 900;
  line-height: 1.5;
  word-break: break-word;
}

.phonetic {
  display: block;
  margin-top: 14rpx;
  color: $text-secondary;
  font-size: 31rpx;
  font-family: monospace;
}

.spelling-card__input-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.feedback-area {
  width: 100%;
  margin-top: 24rpx;
  padding: 24rpx;
  border-radius: $radius-lg;
}

.feedback-area--success {
  background: $success-soft;
}

.feedback-area--danger {
  background: $danger-soft;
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

.feedback-line,
.feedback-answer {
  display: block;
  margin-top: 10rpx;
  color: $text-secondary;
  font-size: 28rpx;
  line-height: 1.45;
}

.feedback-answer {
  color: $text-primary;
  font-weight: 800;
}

.spelling-card__toolbar {
  display: flex;
  justify-content: center;
  gap: 16rpx;
  margin-top: 28rpx;
}

.capsule-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 132rpx;
  height: 72rpx;
  padding: 0 20rpx;
  border-radius: $radius-pill;
  background: $surface-muted;
}

.capsule-label {
  color: $text-secondary;
  font-size: 28rpx;
  font-weight: 700;
}

.bottom-action-area {
  margin-top: auto;
  padding: 28rpx;
  padding-bottom: max(32rpx, env(safe-area-inset-bottom));
}

.split-actions {
  display: flex;
  gap: 18rpx;
}

.action-btn {
  flex: 1;
  min-height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 800;
}
</style>
