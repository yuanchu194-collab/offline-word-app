<template>
  <view 
    class="option-card"
    :class="[
      { 'is-disabled': disabled },
      { 'is-correct': showCorrect },
      { 'is-wrong': showWrong }
    ]"
    @click="handleClick"
    hover-class="option-card--hover"
    :hover-stay-time="100"
  >
    <text class="option-text">{{ option.text }}</text>
    <text v-if="showCorrect" class="option-icon icon-correct">✓</text>
    <text v-if="showWrong" class="option-icon icon-wrong">✗</text>
  </view>
</template>

<script setup lang="ts">
import type { MeaningOption } from '@/src/types/quiz'

const props = defineProps<{
  option: MeaningOption
  disabled?: boolean
  showCorrect?: boolean
  showWrong?: boolean
}>()

const emit = defineEmits<{
  select: []
}>()

function handleClick() {
  if (props.disabled) return
  emit('select')
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.option-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx;
  margin-bottom: 18rpx;
  min-height: 108rpx;
  background: $surface-color;
  border-radius: $radius-lg;
  border: 1rpx solid transparent;
  box-shadow: $shadow-sm;
  transition: all 0.2s ease;
}

.option-card--hover {
  transform: scale(0.98);
  opacity: 0.9;
}

.option-text {
  flex: 1;
  font-size: 30rpx;
  color: $text-primary;
  line-height: 1.5;
}

.option-icon {
  font-size: 34rpx;
  font-weight: bold;
  margin-left: 24rpx;
}

.icon-correct {
  color: $primary-color;
}

.icon-wrong {
  color: $danger-color;
}

/* States */
.is-disabled {
  opacity: 0.7;
  /* Override hover for disabled items */
  &:active, & {
    transform: none;
  }
}

/* Correct state */
.is-correct {
  background: rgba($primary-color, 0.08);
  border-color: rgba($primary-color, 0.3);
  opacity: 1; /* override disabled opacity */
  
  .option-text {
    color: $primary-strong;
    font-weight: 600;
  }
}

/* Wrong state */
.is-wrong {
  background: rgba($danger-color, 0.08);
  border-color: rgba($danger-color, 0.3);
  opacity: 1; /* override disabled opacity */

  .option-text {
    color: $danger-color;
  }
}
</style>
