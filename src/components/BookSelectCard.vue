<template>
  <button class="book-card card" :class="{ 'book-card--active': selected }" hover-class="book-card--hover" @click="emit('select')">
    <view class="book-card__main">
      <text class="book-card__title">{{ title }}</text>
      <text class="book-card__subtitle">{{ subtitle }}</text>
    </view>
    <view class="book-card__meta">
      <text class="book-card__count">{{ total }}</text>
      <text class="book-card__unit">词</text>
    </view>
  </button>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
  total: number
  selected: boolean
}>()

const emit = defineEmits<{
  select: []
}>()
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.book-card {
  display: flex;
  width: 100%;
  min-height: 148rpx;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx;
  text-align: left;
  border: 1rpx solid $border-color;
  transition: all 0.2s ease;
}

.book-card--active {
  border-color: $primary-color;
  background: $primary-soft;
  box-shadow: $shadow-glow;
}

.book-card--hover {
  transform: scale(0.98);
}

.book-card__main {
  flex: 1;
}

.book-card__title {
  display: block;
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 700;
}

.book-card__subtitle {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 26rpx;
  line-height: 1.4;
}

.book-card__meta {
  min-width: 104rpx;
  text-align: right;
}

.book-card__count {
  display: block;
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 700;
}

.book-card--active .book-card__count {
  color: $primary-strong;
}

.book-card__unit {
  color: $text-muted;
  font-size: 24rpx;
}
</style>
