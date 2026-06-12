<template>
  <view class="page safe-bottom">
    <view class="search-header">
      <input 
        class="search-input" 
        v-model="query" 
        placeholder="搜索当前词书中的单词 (支持英文或中文)" 
        focus 
        :adjust-position="false"
      />
      <text class="cancel-text" @click="goBack">取消</text>
    </view>

    <scroll-view scroll-y class="search-results">
      <view v-if="filteredWords.length === 0" class="empty-state">
        <text class="empty-text">未找到相关单词</text>
      </view>
      <view v-else class="results-list">
        <view v-for="word in filteredWords" :key="word.id" class="result-item card">
          <view class="result-item__header">
            <text class="result-item__word">{{ word.word }}</text>
            <button class="icon-btn" @click.stop="store.toggleFavorite(word.id)">
              {{ store.isFavorite(word.id) ? '已收藏' : '收藏' }}
            </button>
          </view>
          <text class="result-item__phonetic">{{ word.phonetic }}</text>
          <text class="result-item__translation">{{ word.translation }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useLearningStore } from '@/src/stores/learning'
import type { WordEntry } from '@/src/types/word'

const store = useLearningStore()
const query = ref('')

onShow(() => {
  store.load()
})

const filteredWords = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) {
    return []
  }
  
  return store.currentBookWords.filter(word => {
    return word.word.toLowerCase().includes(q) || word.translation.includes(q)
  }).slice(0, 50) // Limit results to 50 for performance
})

function goBack() {
  uni.navigateBack()
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.page {
  padding-top: 24rpx;
}

.search-header {
  display: flex;
  align-items: center;
  gap: 18rpx;
  margin-bottom: 24rpx;
}

.search-input {
  flex: 1;
  height: 88rpx;
  background: $surface-color;
  border-radius: $radius-pill;
  padding: 0 28rpx;
  font-size: 30rpx;
  border: 1rpx solid $border-color;
}

.cancel-text {
  color: $primary-color;
  font-size: 30rpx;
  padding: 18rpx 8rpx;
}

.search-results {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.empty-state {
  padding-top: 100rpx;
  text-align: center;
}

.empty-text {
  color: $text-muted;
  font-size: 30rpx;
}

.results-list {
  display: flex;
  flex-direction: column;
}

.result-item {
  padding: 28rpx;
  margin-bottom: 18rpx;
}

.result-item__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.result-item__word {
  color: $text-primary;
  font-size: 34rpx;
  font-weight: 700;
}

.result-item__phonetic {
  display: block;
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 28rpx;
  font-family: monospace;
}

.result-item__translation {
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
  min-width: 112rpx;
  height: 64rpx;
  padding: 0 18rpx;
  font-size: 24rpx;
  font-weight: 700;
  border-radius: $radius-pill;
  color: $primary-strong;
  background: $primary-soft;
  transition: opacity 0.2s;
  
  &:active {
    opacity: 0.6;
  }
}
</style>
