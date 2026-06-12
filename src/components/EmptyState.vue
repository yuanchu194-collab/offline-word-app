<template>
  <view class="empty">
    <text class="empty__title">{{ title }}</text>
    <text class="empty__desc">{{ description }}</text>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.empty {
  padding: 72rpx 36rpx;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.empty__title {
  display: block;
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 800;
}

.empty__desc {
  display: block;
  margin-top: 16rpx;
  color: $text-secondary;
  font-size: 28rpx;
  line-height: 1.5;
  max-width: 560rpx;
}
</style>
