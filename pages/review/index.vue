<template>
  <view class="page-shell">
    <view class="phone-page safe-bottom review-page">
      <view v-if="!isReviewing" class="review-home">
        <view class="review-card card">
          <text class="eyebrow">复习任务</text>
          <text class="title">今日待复习 {{ pendingReviewWords.length }} 个</text>

          <view class="metric-grid">
            <view class="metric-item">
              <text class="metric-number">{{ pendingReviewWords.length }}</text>
              <text class="metric-label">到期复习</text>
            </view>
            <view class="metric-item">
              <text class="metric-number">{{ store.favoriteCount }}</text>
              <text class="metric-label">收藏词</text>
            </view>
            <view class="metric-item">
              <text class="metric-number">{{ store.weakCount }}</text>
              <text class="metric-label">不熟词</text>
            </view>
          </view>

          <button
            v-if="pendingReviewWords.length > 0"
            class="action-btn primary-btn"
            @click="startReview"
          >
            开始复习
          </button>
          <view v-else class="empty-review">
            <text class="empty-title">今天暂时没有到期复习词</text>
            <text class="empty-desc">可以回到学习页完成今日新词。</text>
          </view>
        </view>

        <view v-if="pendingReviewWords.length > 0" class="due-list">
          <text class="section-title">到期词预览</text>
          <view v-for="word in previewWords" :key="word.id" class="due-item card">
            <view>
              <text class="due-word">{{ word.word }}</text>
              <text class="due-translation">{{ word.translation }}</text>
            </view>
          </view>
        </view>
      </view>

      <view v-else class="review-study">
        <view class="study-header">
          <view>
            <text class="study-book">{{ currentWord?.book.toUpperCase() }}</text>
            <text class="study-round">复习回忆</text>
          </view>
          <text class="study-progress">剩余 {{ pendingReviewWords.length }}</text>
        </view>

        <view class="study-content">
          <RecallCard v-if="currentWord" :word="currentWord" @result="onRecall" />
          <view v-else class="finished-card card">
            <text class="finished-title">复习完成</text>
            <text class="finished-desc">今天到期的单词已经处理完。</text>
            <button class="action-btn primary-btn" @click="finishReview">返回复习首页</button>
          </view>
        </view>

        <view class="bottom-action-area" v-if="currentWord && reviewResult">
          <button class="action-btn primary-btn" @click="nextReviewWord">下一个</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import RecallCard from '@/src/components/RecallCard.vue'
import { useLearningStore } from '@/src/stores/learning'
import type { WordEntry } from '@/src/types/word'
import type { RecallResult } from '@/src/types/study'

const store = useLearningStore()
const isReviewing = ref(false)
const currentWord = ref<WordEntry | null>(null)
const reviewResult = ref<RecallResult | null>(null)

onShow(() => {
  store.load()
  store.refreshNow()
  if (store.pendingReviewCount === 0) {
    isReviewing.value = false
    currentWord.value = null
    reviewResult.value = null
  }
})

const pendingReviewWords = computed(() => store.dueReviewWords)
const previewWords = computed(() => pendingReviewWords.value.slice(0, 6))

function startReview() {
  currentWord.value = pendingReviewWords.value[0] || null
  reviewResult.value = null
  isReviewing.value = Boolean(currentWord.value)
}

function onRecall(result: RecallResult) {
  if (!currentWord.value || reviewResult.value) return
  reviewResult.value = result
  store.recordReviewResult(currentWord.value.book, currentWord.value.id, result)
}

function nextReviewWord() {
  currentWord.value = pendingReviewWords.value[0] || null
  reviewResult.value = null
  if (!currentWord.value) {
    isReviewing.value = true
  }
}

function finishReview() {
  isReviewing.value = false
  currentWord.value = null
  reviewResult.value = null
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.review-page {
  min-width: 0;
}

.review-home,
.review-study {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 32rpx;
}

.review-card {
  padding: 36rpx;
}

.eyebrow,
.study-book {
  display: block;
  color: $text-secondary;
  font-size: 24rpx;
  font-weight: 800;
}

.title {
  display: block;
  margin-top: 8rpx;
  color: $text-primary;
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1.15;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16rpx;
  margin: 32rpx 0;
}

.metric-item {
  padding: 22rpx 12rpx;
  border-radius: $radius-lg;
  background: $surface-muted;
  text-align: center;
}

.metric-number {
  display: block;
  color: $text-primary;
  font-size: 44rpx;
  font-weight: 700;
}

.metric-label {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 24rpx;
  font-weight: 700;
}

.empty-review {
  padding: 34rpx 24rpx;
  border-radius: $radius-lg;
  background: $surface-muted;
}

.empty-title {
  display: block;
  color: $text-primary;
  font-size: 32rpx;
  font-weight: 900;
}

.empty-desc {
  display: block;
  margin-top: 10rpx;
  color: $text-secondary;
  font-size: 28rpx;
}

.section-title {
  display: block;
  margin: 30rpx 0 16rpx;
  color: $text-primary;
  font-size: 30rpx;
  font-weight: 900;
}

.due-list {
  padding-bottom: 24rpx;
}

.due-item {
  padding: 24rpx;
  margin-bottom: 16rpx;
}

.due-word {
  display: block;
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 900;
}

.due-translation {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 27rpx;
  line-height: 1.45;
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

.finished-card {
  margin: 24rpx 28rpx;
  padding: 44rpx 28rpx;
  text-align: center;
}

.finished-title {
  display: block;
  color: $text-primary;
  font-size: 36rpx;
  font-weight: 700;
}

.finished-desc {
  display: block;
  margin: 12rpx 0 28rpx;
  color: $text-secondary;
  font-size: 28rpx;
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
</style>
