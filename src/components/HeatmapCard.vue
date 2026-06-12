<template>
  <view class="heatmap-card card">
    <text class="heatmap-title">学习足迹</text>
    <view class="heatmap-container">
      <view class="heatmap-grid">
        <view class="heatmap-col" v-for="(col, colIdx) in gridCols" :key="colIdx">
          <view 
            class="heatmap-cell" 
            v-for="cell in col" 
            :key="cell.date"
            :class="`level-${cell.level}`"
            @click="showCellInfo(cell)"
          ></view>
        </view>
      </view>
    </view>
    <view class="heatmap-legend">
      <text class="legend-text">少</text>
      <view class="heatmap-cell level-0"></view>
      <view class="heatmap-cell level-1"></view>
      <view class="heatmap-cell level-2"></view>
      <view class="heatmap-cell level-3"></view>
      <view class="heatmap-cell level-4"></view>
      <text class="legend-text">多</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useLearningStore } from '@/src/stores/learning'

const store = useLearningStore()

// format: YYYY-MM-DD
function formatDate(date: Date) {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getLevel(count: number) {
  if (count === 0) return 0
  if (count <= 10) return 1
  if (count <= 25) return 2
  if (count <= 50) return 3
  return 4
}

interface CellData {
  date: string
  count: number
  level: number
}

// Generate last 91 days (13 weeks)
const gridCols = computed(() => {
  const stats = store.dailyStats
  const cols: CellData[][] = []
  
  const today = new Date()
  // Generate 91 days backwards
  const days: CellData[] = []
  for (let i = 90; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
    const dateKey = formatDate(d)
    const stat = stats[dateKey] as { newLearned?: number; reviewed?: number; learned?: number } | undefined
    const count = (stat?.newLearned ?? stat?.learned ?? 0) + (stat?.reviewed ?? 0)
    days.push({
      date: dateKey,
      count,
      level: getLevel(count)
    })
  }

  // To make it look like a calendar grid, we should ideally align to day of week.
  // But for a simple heatmap, just grouping them into columns of 7 is fine.
  for (let i = 0; i < days.length; i += 7) {
    cols.push(days.slice(i, i + 7))
  }
  
  return cols
})

function showCellInfo(cell: CellData) {
  if (cell.count === 0) {
    uni.showToast({ title: `${cell.date} 没有学习记录`, icon: 'none' })
  } else {
    uni.showToast({ title: `${cell.date} 学习了 ${cell.count} 个词`, icon: 'none' })
  }
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.heatmap-card {
  padding: 28rpx;
  margin-top: 24rpx;
}

.heatmap-title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: $text-primary;
  margin-bottom: 24rpx;
}

.heatmap-container {
  overflow-x: auto;
  padding-bottom: 16rpx;
}

.heatmap-grid {
  display: flex;
  gap: 8rpx;
}

.heatmap-col {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.heatmap-cell {
  width: 22rpx;
  height: 22rpx;
  border-radius: 6rpx;
  background-color: $surface-muted;
  transition: transform 0.1s;
  
  &:active {
    transform: scale(1.5);
  }
}

/* Colors for heatmap levels */
.level-0 { background-color: $surface-muted; } /* empty gray */
.level-1 { background-color: #D1FAE5; } /* light green */
.level-2 { background-color: #6EE7B7; } /* medium-light green */
.level-3 { background-color: #10B981; } /* primary green */
.level-4 { background-color: #047857; } /* dark green */

.heatmap-legend {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
  margin-top: 16rpx;
}

.legend-text {
  font-size: 24rpx;
  color: $text-muted;
  margin: 0 4rpx;
}
</style>
