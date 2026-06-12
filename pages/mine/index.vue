<template>
  <view class="page-shell">
    <view class="phone-page page safe-bottom mine-page">
      <view class="page-header">
        <text class="page-title">我的</text>
        <text class="page-subtitle">离线学习设置与本机进度</text>
      </view>

      <view class="status-card">
        <view>
          <text class="status-kicker">离线学习中</text>
          <text class="status-book">当前词书：{{ store.currentBookSummary.title }}</text>
        </view>
        <view class="goal-pill">
          <text class="goal-number">{{ store.settings.dailyNewWordTarget }}</text>
          <text class="goal-label">今日目标</text>
        </view>
      </view>

      <view class="section-card card">
        <text class="card-title">学习设置</text>

        <view class="setting-block">
          <text class="setting-label">每日新词数量</text>
          <view class="segmented">
            <view class="seg-item" :class="{ active: store.settings.dailyNewWordTarget === 10 }" @click="setDailyTarget(10)">10</view>
            <view class="seg-item" :class="{ active: store.settings.dailyNewWordTarget === 20 }" @click="setDailyTarget(20)">20</view>
            <view class="seg-item" :class="{ active: store.settings.dailyNewWordTarget === 30 }" @click="setDailyTarget(30)">30</view>
            <view class="seg-item" :class="{ active: store.settings.dailyNewWordTarget === 50 }" @click="setDailyTarget(50)">50</view>
          </view>
        </view>

        <view class="setting-row">
          <view class="setting-copy">
            <text class="setting-label">拼写轮</text>
            <text class="setting-desc">新词学习后增加拼写巩固</text>
          </view>
          <switch class="setting-switch" :checked="store.settings.enableSpellingRound" @change="(e) => updateSetting('enableSpellingRound', e.detail.value)" color="#2F9E73" />
        </view>

        <view class="setting-row">
          <view class="setting-copy">
            <text class="setting-label">自动朗读单词</text>
            <text class="setting-desc">进入单词时播放本地发音</text>
          </view>
          <switch class="setting-switch" :checked="store.settings.autoPlayWord" @change="(e) => updateSetting('autoPlayWord', e.detail.value)" color="#2F9E73" />
        </view>

        <view class="setting-row setting-row--last">
          <view class="setting-copy">
            <text class="setting-label">自动朗读例句</text>
            <text class="setting-desc">有可靠例句时自动朗读</text>
          </view>
          <switch class="setting-switch" :checked="store.settings.autoPlayExample" @change="(e) => updateSetting('autoPlayExample', e.detail.value)" color="#2F9E73" />
        </view>
      </view>

      <view class="section-card card">
        <text class="card-title">本地数据</text>
        <view class="data-grid">
          <view class="data-item">
            <text class="data-value">{{ store.learnedCount }}</text>
            <text class="data-label">已学习</text>
          </view>
          <view class="data-item">
            <text class="data-value">{{ store.masteredCount }}</text>
            <text class="data-label">已掌握</text>
          </view>
          <view class="data-item">
            <text class="data-value">{{ store.favoriteCount }}</text>
            <text class="data-label">收藏词</text>
          </view>
          <view class="data-item">
            <text class="data-value">{{ store.pendingReviewCount }}</text>
            <text class="data-label">待复习</text>
          </view>
        </view>

        <button class="entry-row" @click="goToFavorites">
          <view class="entry-mark"></view>
          <view class="entry-copy">
            <text class="entry-title">查看收藏词</text>
            <text class="entry-desc">集中复习你标记的难词</text>
          </view>
          <text class="entry-arrow">›</text>
        </button>

        <button class="danger-row" @click="confirmClear">
          <view class="danger-copy">
            <text class="danger-title">清空学习记录</text>
            <text class="danger-desc">将删除本机保存的学习进度，词库不会删除。</text>
          </view>
        </button>
      </view>

      <view class="section-card card">
        <text class="card-title">关于</text>
        <view class="about-block">
          <text class="about-title">离线模式</text>
          <text class="about-text">不需要登录，不连接服务器，学习进度保存在手机本地。</text>
        </view>
        <view class="about-block about-block--last">
          <text class="about-title">词库来源</text>
          <text class="about-text">内置 CET4 / CET6 词库，来源说明和许可证见项目 docs 目录。</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { useLearningStore } from '@/src/stores/learning'
import type { StudySettings } from '@/src/types/study'

const store = useLearningStore()

onShow(() => {
  store.load()
  store.refreshNow()
})

function updateSetting<K extends keyof StudySettings>(key: K, value: StudySettings[K]) {
  store.updateSettings({ [key]: value })
}

function setDailyTarget(value: number) {
  store.updateSettings({
    dailyNewWordTarget: value,
    groupSize: value
  })
}

function goToFavorites() {
  uni.navigateTo({ url: '/pages/favorites/index' })
}

function confirmClear() {
  uni.showModal({
    title: '清空学习记录',
    content: '将删除本机保存的学习进度，词库不会删除。确定继续吗？',
    confirmColor: '#E85D5D',
    success: (res) => {
      if (res.confirm) {
        store.clearAll()
        uni.showToast({ title: '已清空', icon: 'success', duration: 900 })
      }
    }
  })
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.mine-page {
  gap: 32rpx;
}

.page-header {
  padding-top: 4rpx;
}

.status-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 28rpx;
  padding: 34rpx 36rpx;
  border-radius: $radius-lg;
  background: linear-gradient(135deg, #EAF7F1 0%, #FFFFFF 100%);
  box-shadow: $shadow-md;
  border: 1rpx solid rgba(229, 236, 231, 0.7);
}

.status-kicker {
  display: block;
  color: $primary-strong;
  font-size: 24rpx;
  font-weight: 700;
}

.status-book {
  display: block;
  margin-top: 10rpx;
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 700;
  line-height: 1.25;
}

.goal-pill {
  flex-shrink: 0;
  width: 132rpx;
  height: 132rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 66rpx;
  background: $surface-color;
  box-shadow: $shadow-sm;
}

.goal-number {
  color: $primary-strong;
  font-size: 36rpx;
  font-weight: 700;
  line-height: 1;
}

.goal-label {
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 22rpx;
}

.section-card {
  padding: 36rpx;
}

.card-title {
  display: block;
  margin-bottom: 28rpx;
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 700;
}

.setting-block {
  padding-bottom: 30rpx;
}

.setting-label {
  display: block;
  color: $text-primary;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1.35;
}

.setting-desc {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 24rpx;
  line-height: 1.45;
}

.segmented {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12rpx;
  margin-top: 20rpx;
}

.seg-item {
  min-height: 76rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-sm;
  background: $surface-muted;
  color: $text-secondary;
  font-size: 30rpx;
  font-weight: 700;
}

.seg-item.active {
  background: $primary-color;
  color: #FFFFFF;
  box-shadow: 0 10rpx 22rpx rgba(47, 158, 115, 0.18);
}

.setting-row {
  min-height: 112rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 28rpx;
  padding: 28rpx 0;
  border-top: 1rpx solid $border-color;
}

.setting-row--last {
  padding-bottom: 0;
}

.setting-copy {
  min-width: 0;
  flex: 1;
}

.setting-switch {
  flex-shrink: 0;
  transform: scale(0.82);
  transform-origin: right center;
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
}

.data-item {
  min-height: 134rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 24rpx;
  border-radius: $radius-md;
  background: $surface-muted;
}

.data-value {
  display: block;
  color: $text-primary;
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1;
}

.data-label {
  display: block;
  margin-top: 12rpx;
  color: $text-secondary;
  font-size: 24rpx;
  font-weight: 500;
}

.entry-row {
  width: 100%;
  min-height: 116rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-top: 24rpx;
  padding: 20rpx 0 0;
  border-top: 1rpx solid $border-color;
  text-align: left;
}

.entry-mark {
  flex-shrink: 0;
  width: 52rpx;
  height: 52rpx;
  border-radius: 26rpx;
  background: $primary-soft;
}

.entry-copy {
  flex: 1;
  min-width: 0;
}

.entry-title,
.danger-title,
.about-title {
  display: block;
  color: $text-primary;
  font-size: 30rpx;
  font-weight: 600;
}

.entry-desc,
.danger-desc,
.about-text {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 24rpx;
  line-height: 1.5;
}

.entry-arrow {
  flex-shrink: 0;
  color: $text-muted;
  font-size: 36rpx;
  line-height: 1;
}

.danger-row {
  width: 100%;
  display: flex;
  margin-top: 20rpx;
  padding: 24rpx;
  border-radius: $radius-md;
  background: $danger-soft;
  text-align: left;
}

.danger-title {
  color: $danger-color;
}

.danger-desc {
  color: #9F4E4E;
}

.about-block {
  padding: 4rpx 0 26rpx;
  border-bottom: 1rpx solid $border-color;
}

.about-block--last {
  padding-top: 26rpx;
  padding-bottom: 0;
  border-bottom: none;
}
</style>
