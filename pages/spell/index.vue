<template>
  <view class="page-shell">
    <view class="phone-page safe-bottom">
      
      <!-- Top Bar -->
      <view class="top-bar">
        <view class="top-bar__nav">
          <button class="back-btn" @click="goBack">
            <text class="back-icon">←</text>
          </button>
          <text class="top-bar__title">拼写特训</text>
          <view class="placeholder-btn"></view> <!-- for flex layout balance -->
        </view>
        <view class="top-bar__progress-area" v-if="!isFinished && totalWords > 0">
          <view class="progress-bar-bg">
            <view class="progress-bar-fill" :style="{ width: `${(currentIndex / totalWords) * 100}%` }"></view>
          </view>
          <text class="progress-text">第 {{ currentIndex + 1 }} / {{ totalWords }} 词</text>
        </view>
      </view>

      <view v-if="isFinished" class="content-area finished-area">
        <view class="score-card">
          <text class="score-title">特训完成！</text>
          <text class="score-number">{{ totalWords }}</text>
          <text class="score-desc">本次特训词数</text>
        </view>
        <view class="bottom-action">
          <button class="primary-btn" @click="goBack">返回</button>
        </view>
      </view>

      <view v-else-if="currentWord" class="content-area">
        <SpellingCard 
          :key="currentWord.id"
          :word="currentWord"
          @next="handleNext"
          @skip-round="handleSkip"
        />
      </view>

      <view v-else class="content-area empty-area">
        <text class="empty-text">当前词书还没有学习记录，先去学习几个单词再来特训吧！</text>
        <view class="bottom-action">
          <button class="primary-btn" @click="goBack">返回</button>
        </view>
      </view>
      
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useLearningStore } from '@/src/stores/learning'
import { getWordById } from '@/src/data'
import SpellingCard from '@/src/components/SpellingCard.vue'
import type { WordEntry } from '@/src/types/word'
import type { SpellingResult } from '@/src/types/study'

const store = useLearningStore()

const quizWords = ref<WordEntry[]>([])
const currentIndex = ref(0)

const totalWords = computed(() => quizWords.value.length)
const currentWord = computed(() => quizWords.value[currentIndex.value])
const isFinished = computed(() => currentIndex.value >= totalWords.value && totalWords.value > 0)

onShow(() => {
  store.load()
  initQuiz()
})

function shuffle<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function initQuiz() {
  const learnedIds = Object.keys(store.records)
    .filter(key => key.startsWith(store.selectedBook))
    .map(key => store.records[key].wordId)

  const shuffledIds = shuffle(learnedIds).slice(0, 20)
  
  quizWords.value = shuffledIds
    .map(id => getWordById(store.selectedBook, id))
    .filter((w): w is WordEntry => Boolean(w))

  currentIndex.value = 0
}

function handleNext(result: SpellingResult) {
  if (!currentWord.value) return
  
  // Update learning record
  store.recordSpellingPracticeResult(store.selectedBook, currentWord.value.id, result)
  
  currentIndex.value++
}

function handleSkip() {
  if (!currentWord.value) return

  store.recordSpellingPracticeResult(store.selectedBook, currentWord.value.id, 'skipped')
  currentIndex.value++
}

function goBack() {
  uni.navigateBack()
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.top-bar {
  padding: 28rpx 28rpx 14rpx;
  background: transparent;
}

.top-bar__nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.back-btn, .placeholder-btn {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-pill;
  background: $surface-muted;
}

.back-icon {
  font-size: 34rpx;
  color: $text-secondary;
  font-weight: bold;
}

.top-bar__title {
  font-size: 30rpx;
  font-weight: 700;
  color: $text-primary;
}

.top-bar__progress-area {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.progress-bar-bg {
  height: 8rpx;
  background: $border-color;
  border-radius: 4rpx;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  background: $primary-color;
  border-radius: 4rpx;
  transition: width 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.progress-text {
  font-size: 24rpx;
  color: $text-muted;
  text-align: right;
  font-weight: 600;
}

.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  /* 内容区留白 */
  padding: 0;
}

.finished-area {
  padding: 32rpx;
}

.score-card {
  padding: 80rpx 40rpx;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32rpx;
}

.score-title {
  font-size: 48rpx;
  color: $text-primary;
  font-weight: 800;
  letter-spacing: 1rpx;
}

.score-number {
  font-size: 120rpx;
  color: $primary-color;
  font-weight: 900;
}

.score-desc {
  font-size: 32rpx;
  color: $text-secondary;
  font-weight: 500;
}

.empty-area {
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
  text-align: center;
}

.empty-text {
  font-size: 30rpx;
  color: $text-secondary;
  line-height: 1.6;
  margin-bottom: 64rpx;
  padding: 0 40rpx;
}

.bottom-action {
  padding: 28rpx;
  margin-top: auto;
}

.primary-btn {
  min-height: 96rpx;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-pill;
  font-size: 32rpx;
  font-weight: 700;
  color: #fff;
  background: $primary-color;
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  letter-spacing: 1rpx;
  
  &:active {
    transform: scale(0.96);
  }
}
</style>
