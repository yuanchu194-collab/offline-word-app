<template>
  <view class="complete-card card">
    <view class="complete-mark">
      <text class="complete-mark__text">✓</text>
    </view>
    <text class="title">本组学习完成</text>
    <text class="subtitle">这组单词已加入本地复习计划</text>

    <view class="stats-grid">
      <view class="stat-box">
        <text class="stat-val primary">{{ total }}</text>
        <text class="stat-label">新学词数</text>
      </view>
      <view class="stat-box">
        <text class="stat-val success">{{ knownCount }}</text>
        <text class="stat-label">认识</text>
      </view>
      <view class="stat-box">
        <text class="stat-val warning">{{ vagueCount }}</text>
        <text class="stat-label">模糊</text>
      </view>
      <view class="stat-box">
        <text class="stat-val danger">{{ unknownCount }}</text>
        <text class="stat-label">不认识</text>
      </view>
      <view class="stat-box">
        <text class="stat-val success">{{ spellCorrectCount }}</text>
        <text class="stat-label">拼写正确</text>
      </view>
      <view class="stat-box">
        <text class="stat-val danger">{{ spellWrongCount }}</text>
        <text class="stat-label">拼写错误</text>
      </view>
    </view>

    <view class="review-plan">
      <text class="review-plan__number">{{ reviewPlanCount }}</text>
      <text class="review-plan__text">个单词已加入复习计划</text>
    </view>

    <view class="complete-actions">
      <button class="action-btn primary-btn" @click="emit('next-group')">继续下一组</button>
      <button class="action-btn secondary-btn" @click="emit('review')">去复习</button>
      <button class="action-btn ghost-btn" @click="emit('home')">返回首页</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useLearningStore } from '../stores/learning'

const emit = defineEmits<{
  (e: 'next-group'): void
  (e: 'review'): void
  (e: 'home'): void
}>()

const store = useLearningStore()
const session = computed(() => store.currentStudySession)

const total = computed(() => session.value?.wordIds.length || 0)
const reviewPlanCount = computed(() => total.value)

const knownCount = computed(() => {
  if (!session.value) return 0
  return Object.values(session.value.roundResults.recall).filter((result) => result === 'known').length
})

const vagueCount = computed(() => {
  if (!session.value) return 0
  return Object.values(session.value.roundResults.recall).filter((result) => result === 'vague').length
})

const unknownCount = computed(() => {
  if (!session.value) return 0
  return Object.values(session.value.roundResults.recall).filter((result) => result === 'unknown').length
})

const spellCorrectCount = computed(() => {
  if (!session.value) return 0
  return Object.values(session.value.roundResults.spelling).filter((result) => result === 'correct').length
})

const spellWrongCount = computed(() => {
  if (!session.value) return 0
  return Object.values(session.value.roundResults.spelling).filter((result) => result === 'wrong').length
})
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.complete-card {
  margin: 24rpx 28rpx;
  padding: 40rpx 28rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.complete-mark {
  width: 112rpx;
  height: 112rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 56rpx;
  background: $primary-soft;
}

.complete-mark__text {
  color: $primary-strong;
  font-size: 56rpx;
  font-weight: 900;
}

.title {
  display: block;
  margin-top: 28rpx;
  color: $text-primary;
  font-size: 36rpx;
  font-weight: 900;
}

.subtitle {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 28rpx;
}

.stats-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
  margin-top: 32rpx;
}

.stat-box {
  padding: 22rpx 16rpx;
  border-radius: $radius-lg;
  background: $surface-muted;
}

.stat-val {
  display: block;
  font-size: 34rpx;
  font-weight: 900;
  line-height: 1.1;
}

.stat-label {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 24rpx;
  font-weight: 700;
}

.primary { color: $primary-strong; }
.success { color: $success-strong; }
.warning { color: $warning-color; }
.danger { color: $danger-color; }

.review-plan {
  width: 100%;
  margin-top: 22rpx;
  padding: 24rpx;
  border-radius: $radius-lg;
  background: $primary-soft;
}

.review-plan__number {
  color: $primary-strong;
  font-size: 36rpx;
  font-weight: 900;
}

.review-plan__text {
  margin-left: 8rpx;
  color: $primary-strong;
  font-size: 28rpx;
  font-weight: 800;
}

.complete-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-top: 28rpx;
}

.action-btn {
  min-height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 31rpx;
  font-weight: 800;
}

.ghost-btn {
  color: $text-secondary;
  background: transparent;
}
</style>
