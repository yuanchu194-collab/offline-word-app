<template>
  <view class="page safe-bottom">
    <view class="header">
      <text class="page-title">词书</text>
      <text class="page-subtitle">选择要学习的词书</text>
    </view>

    <view class="content-area books">
      <view class="search-entry" hover-class="search-entry--hover" @click="goToSearch">
        <text class="search-icon">查</text>
        <text class="search-text">搜索当前词书中的单词...</text>
      </view>

      <BookSelectCard
        v-for="book in bookSummaries"
        :key="book.id"
        :title="book.title"
        :subtitle="book.subtitle"
        :total="book.total"
        :selected="book.id === store.selectedBook"
        @select="selectBook(book.id)"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import BookSelectCard from '@/src/components/BookSelectCard.vue'
import { bookSummaries } from '@/src/data'
import { useLearningStore } from '@/src/stores/learning'
import type { WordBookId } from '@/src/types/word'

const store = useLearningStore()

onShow(() => {
  store.load()
})

function selectBook(book: WordBookId) {
  if (book === store.selectedBook) return

  const hasUnfinishedSession = Boolean(
    store.currentStudySession && store.currentStudySession.currentRound !== 'completed'
  )

  if (hasUnfinishedSession) {
    uni.showModal({
      title: '切换词书',
      content: '当前有未完成的学习组，切换词书会结束这组学习。确定继续吗？',
      confirmText: '继续切换',
      success: (res) => {
        if (res.confirm) {
          applyBookSelection(book)
        }
      }
    })
    return
  }

  applyBookSelection(book)
}

function applyBookSelection(book: WordBookId) {
  store.selectBook(book)
  uni.showToast({
    title: `已切换到 ${book.toUpperCase()}`,
    icon: 'none',
    duration: 900
  })
}

function goToSearch() {
  uni.navigateTo({
    url: '/pages/search/index'
  })
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.header {
  margin-bottom: 32rpx;
}

.books {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.search-entry {
  display: flex;
  align-items: center;
  min-height: 96rpx;
  padding: 20rpx 28rpx;
  background: $surface-color;
  border-radius: $radius-lg;
  gap: 16rpx;
  transition: all 0.2s;
  border: 1rpx solid $border-color;
  box-shadow: $shadow-sm;
  margin-bottom: 4rpx;
}

.search-entry--hover {
  opacity: 0.8;
  transform: scale(0.98);
}

.search-icon {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 24rpx;
  background: $primary-soft;
  color: $primary-strong;
  font-size: 22rpx;
  font-weight: 700;
}

.search-text {
  color: $text-secondary;
  font-size: 30rpx;
}
</style>
