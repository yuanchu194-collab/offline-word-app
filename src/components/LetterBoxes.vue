<template>
  <view class="letter-boxes-wrapper" @click="focusInput">
    <input
      ref="hiddenInput"
      class="hidden-input"
      :value="modelValue"
      @input="onInput"
      @confirm="onConfirm"
      :maxlength="length"
      :focus="isFocused"
      @focus="isFocused = true"
      @blur="isFocused = false"
      :disabled="status !== 'typing'"
      :adjust-position="false"
      type="text"
    />
    
    <view class="boxes-container">
      <view
        v-for="i in length"
        :key="i"
        class="letter-box"
        :class="getBoxClass(i)"
      >
        <text class="box-char" :class="getCharClass(i)">
          {{ getDisplayChar(i) }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { SpellingStatus } from '@/src/types/spelling'

const props = defineProps<{
  length: number
  modelValue: string
  status: SpellingStatus
  hint?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [val: string]
  'confirm': []
}>()

const isFocused = ref(false)

function focusInput() {
  if (props.status === 'typing') {
    isFocused.value = true
  }
}

function onInput(e: any) {
  // Allow only English letters
  const val = e.detail.value.replace(/[^a-zA-Z]/g, '')
  emit('update:modelValue', val)
}

function onConfirm() {
  emit('confirm')
}

function getDisplayChar(index: number) {
  const i = index - 1
  const char = props.modelValue[i]
  if (char) return char

  const hChar = props.hint?.[i]
  if (hChar && hChar !== ' ') return hChar

  return ''
}

function getCharClass(index: number) {
  const i = index - 1
  if (!props.modelValue[i] && props.hint?.[i] && props.hint?.[i] !== ' ') {
    return 'is-hint-char'
  }
  return ''
}

function getBoxClass(index: number) {
  const classes = []
  const i = index - 1
  
  if (props.status === 'typing') {
    if (i === props.modelValue.length && isFocused.value) {
      classes.push('is-active')
    }
  } else if (props.status === 'correct' || props.status === 'revealed') {
    classes.push('is-correct-box')
  } else if (props.status === 'wrong') {
    classes.push('is-wrong-box')
  }
  
  return classes.join(' ')
}
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.letter-boxes-wrapper {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 24rpx 0;
}

.hidden-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  z-index: 1;
  color: transparent;
  background: transparent;
}

.boxes-container {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  justify-content: center;
  position: relative;
  z-index: 2;
  pointer-events: none;
}

.letter-box {
  width: 72rpx;
  height: 92rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-lg;
  background: $surface-solid;
  border: 1rpx solid $border-color;
  transition: all 0.15s ease-out;
  position: relative;
}

.box-char {
  font-size: 42rpx;
  font-weight: 800;
  color: $text-primary;
  text-transform: uppercase;
  animation: popIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.is-hint-char {
  color: $warning-color;
  opacity: 1;
  font-weight: 700;
  animation: none;
}

/* States */
.is-active {
  border-color: $primary-color;
  box-shadow: $shadow-glow;
  transform: translateY(-2rpx);
}

.is-active::after {
  content: '';
  position: absolute;
  bottom: 16rpx;
  width: 32rpx;
  height: 6rpx;
  background: $primary-color;
  border-radius: 4rpx;
  animation: blink 1s infinite;
}

.is-correct-box {
  background: $success-color;
  border-color: $success-color;
  
  .box-char {
    color: #FFFFFF;
  }
}

.is-wrong-box {
  background: $danger-soft;
  border-color: $danger-color;
  animation: shakeX 0.4s ease-in-out;
  
  .box-char {
    color: $danger-color;
  }
}

@keyframes popIn {
  0% { transform: scale(0.6); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes shakeX {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-10rpx); }
  40% { transform: translateX(10rpx); }
  60% { transform: translateX(-10rpx); }
  80% { transform: translateX(10rpx); }
}

@keyframes blink {
  0%, 100% { opacity: 0; }
  50% { opacity: 1; }
}
</style>
