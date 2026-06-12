<template>
  <view class="quiz-card card">
    <view class="quiz-main">
      <text class="word-text">{{ word.word }}</text>
      <text class="phonetic-text" v-if="word.phonetic">{{ word.phonetic }}</text>
    </view>

    <view class="options-container">
      <button
        v-for="opt in options"
        :key="opt.id"
        class="option-btn"
        :class="getOptionClass(opt)"
        :disabled="status !== 'typing'"
        @click="handleSelect(opt)"
      >
        <text class="option-text">{{ opt.translation }}</text>
      </button>
    </view>

    <view v-if="status !== 'typing'" class="feedback-area" :class="feedbackClass">
      <text class="feedback-title">{{ feedbackTitle }}</text>
      <text v-if="selectedOption" class="feedback-line">你的选择：{{ selectedOption.translation }}</text>
      <text class="feedback-answer">正确释义：{{ word.translation }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useLearningStore } from '../stores/learning'
import { speakEnglish } from '../utils/tts'
import type { WordEntry } from '../types/word'
import type { RecognitionResult } from '../types/study'

const props = defineProps<{
  word: WordEntry
}>()

const emit = defineEmits<{
  (e: 'result', res: RecognitionResult): void
}>()

const store = useLearningStore()
const status = ref<'typing' | 'correct' | 'wrong'>('typing')
const selectedId = ref<string>('')
const options = ref<WordEntry[]>([])

const selectedOption = computed(() => {
  return options.value.find((item) => item.id === selectedId.value)
})

const feedbackTitle = computed(() => {
  return status.value === 'correct' ? '答对了' : '还差一点'
})

const feedbackClass = computed(() => {
  return status.value === 'correct' ? 'feedback-area--success' : 'feedback-area--danger'
})

function generateOptions() {
  const pool = store.currentBookWords.filter((item) => {
    return item.id !== props.word.id && item.translation !== props.word.translation
  })

  const randomOptions: WordEntry[] = []
  while (randomOptions.length < 3 && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length)
    randomOptions.push(pool[index])
    pool.splice(index, 1)
  }

  const all = [props.word, ...randomOptions]
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  options.value = all
}

watch(
  () => props.word.id,
  () => {
    status.value = 'typing'
    selectedId.value = ''
    generateOptions()
    if (store.settings.autoPlayWord) {
      setTimeout(() => {
        speakEnglish(props.word.word, store.settings, { showError: false })
      }, 150)
    }
  },
  { immediate: true }
)

function handleSelect(opt: WordEntry) {
  if (status.value !== 'typing') return
  selectedId.value = opt.id

  if (opt.id === props.word.id) {
    status.value = 'correct'
    emit('result', 'correct')
  } else {
    status.value = 'wrong'
    emit('result', 'wrong')
  }
}

function getOptionClass(opt: WordEntry) {
  if (status.value === 'typing') return ''
  if (opt.id === props.word.id) return 'is-correct'
  if (opt.id === selectedId.value) return 'is-wrong'
  return 'is-dimmed'
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.quiz-card {
  margin: 24rpx 28rpx;
  padding: 42rpx 28rpx 32rpx;
  display: flex;
  flex-direction: column;
}

.quiz-main {
  text-align: center;
  margin-bottom: 42rpx;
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

.options-container {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.option-btn {
  width: 100%;
  min-height: 108rpx;
  padding: 24rpx 28rpx;
  border-radius: $radius-lg;
  border: 1rpx solid transparent;
  background: $surface-muted;
  display: flex;
  align-items: center;
  text-align: left;
}

.option-text {
  color: $text-primary;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1.5;
}

.is-correct {
  background: $success-soft;
  border-color: rgba(34, 197, 94, 0.45);

  .option-text {
    color: $success-strong;
    font-weight: 800;
  }
}

.is-wrong {
  background: $danger-soft;
  border-color: rgba(239, 68, 68, 0.45);

  .option-text {
    color: $danger-color;
    font-weight: 800;
  }
}

.is-dimmed {
  opacity: 0.55;
}

.feedback-area {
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
  font-weight: 700;
}
</style>
