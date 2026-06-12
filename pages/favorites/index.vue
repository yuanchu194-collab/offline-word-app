<template>
  <view class="page safe-bottom">
    <view class="header">
      <text class="page-title">生词本</text>
      <text class="page-subtitle">共 {{ favoriteWords.length }} 个生词</text>
    </view>

    <view v-if="favoriteWords.length === 0" class="content-area empty-area">
      <EmptyState title="暂无生词" description="在学习或复习时，点击卡片右上角的星号即可收藏到这里。" />
    </view>

    <scroll-view v-else scroll-y class="favorites-list">
      <view v-for="word in favoriteWords" :key="word.id" class="fav-item card">
        <view class="fav-item__header">
          <text class="fav-item__word">{{ word.word }}</text>
          <button class="icon-btn" @click="store.toggleFavorite(word.id)">移除</button>
        </view>
        <text class="fav-item__phonetic">{{ word.phonetic }}</text>
        <text class="fav-item__translation">{{ word.translation }}</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import EmptyState from '@/src/components/EmptyState.vue'
import { useLearningStore } from '@/src/stores/learning'
import { getWordById } from '@/src/data'
import type { WordEntry } from '@/src/types/word'

const store = useLearningStore()

onShow(() => {
  store.load()
})

const favoriteWords = computed(() => {
  return store.favorites
    .map(id => {
      const book = id.startsWith('cet6') ? 'cet6' : 'cet4'
      return getWordById(book, id)
    })
    .filter((w): w is WordEntry => Boolean(w))
    .reverse() // Show newest first
})
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.header {
  margin-bottom: 28rpx;
}

.empty-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.favorites-list {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.fav-item {
  padding: 28rpx;
  margin-bottom: 18rpx;
}

.fav-item__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fav-item__word {
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 700;
}

.fav-item__phonetic {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 28rpx;
  font-family: monospace;
}

.fav-item__translation {
  display: block;
  margin-top: 16rpx;
  color: $text-primary;
  font-size: 30rpx;
  line-height: 1.5;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 96rpx;
  height: 64rpx;
  padding: 0 18rpx;
  font-size: 24rpx;
  font-weight: 700;
  border-radius: $radius-pill;
  color: $danger-color;
  background: $danger-soft;
  transition: opacity 0.2s;
  
  &:active {
    opacity: 0.6;
  }
}
</style>
