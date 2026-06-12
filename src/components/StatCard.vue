<template>
  <view class="stat-card card">
    <text class="stat-card__value">{{ value }}</text>
    <text class="stat-card__label">{{ label }}</text>
    <text v-if="hint" class="stat-card__hint">{{ hint }}</text>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  hint?: string
}>()
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.stat-card {
  min-height: 176rpx;
  padding: 28rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: $surface-color;
}

.stat-card__value {
  display: block;
  color: $primary-strong;
  font-size: 44rpx;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 8rpx;
}

.stat-card__label {
  display: block;
  color: $text-primary;
  font-size: 26rpx;
  font-weight: 600;
}

.stat-card__hint {
  display: block;
  margin-top: 10rpx;
  color: $text-muted;
  font-size: 22rpx;
  line-height: 1.4;
}
</style>
