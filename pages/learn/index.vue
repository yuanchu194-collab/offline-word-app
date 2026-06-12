<template>
  <view class="page-shell">
    <view class="phone-page safe-bottom learn-page">
      <view v-if="showTodayPanel" class="today-view">
        <view class="hero-card card">
          <view class="hero-card__top">
            <view>
              <text class="eyebrow">今日任务</text>
              <text class="hero-title">{{ store.currentBookSummary.title }}</text>
            </view>
            <text class="streak-pill">连续 {{ store.streakDays }} 天</text>
          </view>

          <view class="progress-block">
            <view class="progress-row">
              <text class="progress-label">今日新学</text>
              <text class="progress-value">{{ todayNewLearned }} / {{ dailyTarget }}</text>
            </view>
            <view class="progress-track">
              <view class="progress-fill" :style="{ width: `${todayProgressPercent}%` }"></view>
            </view>
          </view>

          <view class="task-grid">
            <view class="task-metric">
              <text class="task-number">{{ store.pendingReviewCount }}</text>
              <text class="task-label">待复习</text>
            </view>
            <view class="task-metric">
              <text class="task-number">{{ store.learnedInCurrentBook }}</text>
              <text class="task-label">已学习</text>
            </view>
            <view class="task-metric">
              <text class="task-number">{{ remainingNewWords }}</text>
              <text class="task-label">剩余新词</text>
            </view>
          </view>
        </view>

        <view class="primary-actions">
          <button v-if="hasUnfinishedSession" class="action-btn primary-btn" @click="continueSession">
            继续学习
          </button>
          <button v-else class="action-btn primary-btn" :disabled="isBookFinished" @click="startSession">
            {{ isBookFinished ? '当前词书已学完' : '开始今日学习' }}
          </button>
          <button v-if="store.pendingReviewCount > 0" class="action-btn secondary-btn" @click="goReview">
            开始复习 {{ store.pendingReviewCount }} 个
          </button>
        </view>

        <view class="hint-card">
          <text class="hint-title">今天建议</text>
          <text class="hint-text">{{ taskHint }}</text>
        </view>
      </view>

      <view v-else class="study-view">
        <view class="study-header">
          <view>
            <text class="study-book">{{ store.currentBookSummary.title }}</text>
            <text class="study-round">{{ roundName }}</text>
          </view>
          <text class="study-progress">{{ progressText }}</text>
        </view>

        <view class="study-content">
          <MeaningQuizCard
            v-if="session?.currentRound === 'recognition' && currentWord"
            :word="currentWord"
            @result="onRecognition"
          />
          <RecallCard
            v-else-if="session?.currentRound === 'recall' && currentWord"
            :word="currentWord"
            @result="onRecall"
          />
          <SpellingCard
            v-else-if="session?.currentRound === 'spelling' && currentWord"
            :word="currentWord"
            @next="onSpelling"
            @skip-round="onSkipSpellingRound"
          />
          <GroupCompleteCard
            v-else-if="session?.currentRound === 'completed'"
            @next-group="startSession"
            @review="goReview"
            @home="returnHome"
          />
        </view>

        <view class="bottom-action-area" v-if="needsNextButton">
          <button class="action-btn primary-btn" @click="nextWordInRound">下一个</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import MeaningQuizCard from '@/src/components/MeaningQuizCard.vue'
import RecallCard from '@/src/components/RecallCard.vue'
import SpellingCard from '@/src/components/SpellingCard.vue'
import GroupCompleteCard from '@/src/components/GroupCompleteCard.vue'
import { useLearningStore } from '@/src/stores/learning'
import { getWordById } from '@/src/data'
import type { RecognitionResult, RecallResult, SpellingResult } from '@/src/types/study'

const store = useLearningStore()

const isStudying = ref(false)
const recognitionResult = ref<RecognitionResult | null>(null)
const recallResult = ref<RecallResult | null>(null)
const spellingResult = ref<SpellingResult | null>(null)

onShow(() => {
  store.load()
  store.refreshNow()
  if (!store.currentStudySession) {
    isStudying.value = false
  }
})

const session = computed(() => store.currentStudySession)

const hasUnfinishedSession = computed(() => {
  return Boolean(session.value && session.value.currentRound !== 'completed')
})

const showTodayPanel = computed(() => {
  return !isStudying.value && (!session.value || session.value.currentRound !== 'completed')
})

const todayNewLearned = computed(() => store.todayStats.newLearned)
const dailyTarget = computed(() => store.settings.dailyNewWordTarget)

const todayProgressPercent = computed(() => {
  if (dailyTarget.value <= 0) return 0
  return Math.min(100, Math.round((todayNewLearned.value / dailyTarget.value) * 100))
})

const remainingNewWords = computed(() => {
  return Math.max(0, store.currentBookWords.length - store.learnedInCurrentBook)
})

const isBookFinished = computed(() => {
  return store.currentBookWords.length > 0 && remainingNewWords.value === 0
})

const currentWord = computed(() => {
  if (!session.value) return null
  if (session.value.currentIndex >= session.value.wordIds.length) return null
  const wordId = session.value.wordIds[session.value.currentIndex]
  return getWordById(session.value.book, wordId) || null
})

const roundName = computed(() => {
  switch (session.value?.currentRound) {
    case 'recognition':
      return '认识轮'
    case 'recall':
      return '回忆轮'
    case 'spelling':
      return '拼写轮'
    case 'completed':
      return '本组完成'
    default:
      return ''
  }
})

const progressText = computed(() => {
  if (!session.value || session.value.currentRound === 'completed') return ''
  return `${session.value.currentIndex + 1} / ${session.value.wordIds.length}`
})

const needsNextButton = computed(() => {
  if (!session.value) return false
  if (session.value.currentRound === 'recognition') return Boolean(recognitionResult.value)
  if (session.value.currentRound === 'recall') return Boolean(recallResult.value)
  return false
})

const taskHint = computed(() => {
  if (hasUnfinishedSession.value) return '你有一组学习还没完成，建议先继续，避免学习记录断在中途。'
  if (store.pendingReviewCount > 0) return '先完成到期复习，再开始新词，记忆会更稳。'
  if (todayNewLearned.value >= dailyTarget.value) return '今日新词目标已完成，可以轻量复习或休息。'
  return '先完成今日新词目标，再根据待复习数量安排复习。'
})

function resetAnswerState() {
  recognitionResult.value = null
  recallResult.value = null
  spellingResult.value = null
}

function startSession() {
  store.clearCurrentSession()
  const success = store.startStudySession()
  resetAnswerState()
  if (!success) {
    isStudying.value = false
    uni.showToast({ title: '当前词书已学完', icon: 'none' })
    return
  }
  isStudying.value = true
}

function continueSession() {
  restoreAnswerState()
  isStudying.value = true
}

function restoreAnswerState() {
  resetAnswerState()
  if (!session.value || !currentWord.value) return

  const wordId = currentWord.value.id
  if (session.value.currentRound === 'recognition') {
    recognitionResult.value = session.value.roundResults.recognition[wordId] || null
  } else if (session.value.currentRound === 'recall') {
    recallResult.value = session.value.roundResults.recall[wordId] || null
  } else if (session.value.currentRound === 'spelling') {
    spellingResult.value = session.value.roundResults.spelling[wordId] || null
  }
}

function nextWordInRound() {
  if (!session.value) return

  if (session.value.currentIndex + 1 < session.value.wordIds.length) {
    session.value.currentIndex += 1
    store.save()
  } else {
    store.proceedToNextRound()
  }
  resetAnswerState()
}

function onRecognition(res: RecognitionResult) {
  if (!currentWord.value) return
  recognitionResult.value = res
  store.submitRecognitionResult(currentWord.value.id, res)
}

function onRecall(res: RecallResult) {
  if (!currentWord.value) return
  recallResult.value = res
  store.submitRecallResult(currentWord.value.id, res)
}

function onSpelling(res: SpellingResult) {
  if (!currentWord.value) return
  spellingResult.value = res
  store.submitSpellingResult(currentWord.value.id, res)
  nextWordInRound()
}

function onSkipSpellingRound() {
  if (!session.value) return
  session.value.currentRound = 'completed'
  store.finishStudySession()
}

function goReview() {
  uni.switchTab({ url: '/pages/review/index' })
}

function returnHome() {
  store.clearCurrentSession()
  resetAnswerState()
  isStudying.value = false
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.learn-page {
  min-width: 0;
}

.today-view,
.study-view {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 32rpx;
}

.hero-card {
  padding: 36rpx;
}

.hero-card__top {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
  align-items: flex-start;
}

.eyebrow,
.study-book {
  display: block;
  color: $text-secondary;
  font-size: 24rpx;
  font-weight: 700;
}

.hero-title {
  display: block;
  margin-top: 8rpx;
  color: $text-primary;
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1.1;
}

.streak-pill {
  flex-shrink: 0;
  padding: 12rpx 20rpx;
  border-radius: $radius-pill;
  background: $primary-soft;
  color: $primary-strong;
  font-size: 24rpx;
  font-weight: 800;
}

.progress-block {
  margin-top: 36rpx;
}

.progress-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 14rpx;
}

.progress-label {
  color: $text-secondary;
  font-size: 28rpx;
  font-weight: 700;
}

.progress-value {
  color: $text-primary;
  font-size: 30rpx;
  font-weight: 900;
}

.progress-track {
  height: 14rpx;
  overflow: hidden;
  border-radius: $radius-pill;
  background: $surface-muted;
}

.progress-fill {
  height: 100%;
  border-radius: $radius-pill;
  background: $primary-color;
}

.task-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16rpx;
  margin-top: 32rpx;
}

.task-metric {
  padding: 22rpx 12rpx;
  border-radius: $radius-lg;
  background: $surface-muted;
  text-align: center;
}

.task-number {
  display: block;
  color: $text-primary;
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1.1;
}

.task-label {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 24rpx;
  font-weight: 700;
}

.primary-actions {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  margin-top: 28rpx;
}

.hint-card {
  margin-top: 24rpx;
  padding: 26rpx 28rpx;
  border-radius: $radius-lg;
  background: $warning-soft;
}

.hint-title {
  display: block;
  color: #9A5B00;
  font-size: 26rpx;
  font-weight: 900;
}

.hint-text {
  display: block;
  margin-top: 8rpx;
  color: #7A4A00;
  font-size: 28rpx;
  line-height: 1.5;
}

.study-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 6rpx 0 18rpx;
}

.study-round {
  display: block;
  margin-top: 6rpx;
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 700;
}

.study-progress {
  flex-shrink: 0;
  padding: 12rpx 20rpx;
  border-radius: $radius-pill;
  background: $surface-color;
  color: $text-secondary;
  font-size: 26rpx;
  font-weight: 800;
  border: 1rpx solid $border-color;
}

.study-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin: 0 -32rpx;
}

.bottom-action-area {
  padding-top: 18rpx;
  padding-bottom: max(20rpx, env(safe-area-inset-bottom));
}

.action-btn {
  width: 100%;
  min-height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 800;
}

.action-btn[disabled] {
  opacity: 0.5;
}
</style>
