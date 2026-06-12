<template>
  <view class="page safe-bottom">
    <view class="header">
      <text class="page-title">统计</text>
      <text class="page-subtitle">学习数据保存在本机</text>
    </view>

    <view class="content-area">
      <view class="stats-grid">
        <StatCard label="今日新学" :value="store.todayStats.newLearned" hint="首次学习新词" />
        <StatCard label="今日复习" :value="store.todayStats.reviewed" hint="完成复习次数" />
        <StatCard label="已掌握" :value="store.masteredCount" hint="连续3次认识" />
        <StatCard label="待复习" :value="store.pendingReviewCount" hint="已到复习时间" />
        <StatCard label="连续天数" :value="store.streakDays" hint="每日至少学习" />
      </view>

      <HeatmapCard />
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import StatCard from '@/src/components/StatCard.vue'
import HeatmapCard from '@/src/components/HeatmapCard.vue'
import { useLearningStore } from '@/src/stores/learning'

const store = useLearningStore()

onShow(() => {
  store.load()
  store.refreshNow()
})
</script>

<style scoped lang="scss">
.header {
  margin-bottom: 32rpx;
}

.content-area {
  display: flex;
  flex-direction: column;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18rpx;
}
</style>
