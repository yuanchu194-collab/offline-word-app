<template>
  <view class="quiz-card card">
    <view class="quiz-card__header">
      <text class="quiz-card__book">{{ bookLabel }}</text>
      <view class="quiz-card__header-right">
        <text v-if="progressText" class="quiz-card__progress">{{ progressText }}</text>
        <button class="icon-btn favorite-btn" @click.stop="toggleFav">
          {{ isFav ? '已收藏' : '收藏' }}
        </button>
      </view>
    </view>

    <view class="quiz-card__main">
      <text class="quiz-card__word">{{ word.word }}</text>
      <view class="quiz-card__phonetic-wrap">
        <text class="quiz-card__phonetic">{{ word.phonetic || '暂无音标' }}</text>
        <button class="icon-btn audio-btn" @click.stop="playWordAudio">发音</button>
      </view>
      <text v-if="!quizState.answered" class="quiz-card__hint">先回想词义，再选择你认为正确的释义</text>
    </view>

    <view class="quiz-card__options">
      <MeaningOptionCard 
        v-for="opt in quizState.options" 
        :key="opt.id"
        :option="opt"
        :disabled="quizState.answered"
        :show-correct="quizState.answered && opt.isCorrect"
        :show-wrong="quizState.answered && quizState.selectedOptionId === opt.id && !opt.isCorrect"
        @select="handleOptionSelect(opt)"
      />
    </view>

    <!-- Answer Area -->
    <view v-if="quizState.answered" class="quiz-card__answer">
      <view class="quiz-card__block">
        <text class="quiz-card__label">中文释义</text>
        <text class="quiz-card__text">{{ word.translation }}</text>
      </view>

      <view class="quiz-card__note">
        <text class="quiz-card__label">我的便签</text>
        <view v-if="!isEditingNote" class="note-display" @click="startEditNote">
          <text v-if="existingNote" class="note-content">{{ existingNote }}</text>
          <text v-else class="note-placeholder">✏️ 添加记忆便签或口诀...</text>
        </view>
        <view v-else class="note-edit">
          <textarea 
            v-model="noteText" 
            class="note-input" 
            placeholder="输入你的记忆口诀..." 
            :auto-height="true"
            :focus="true"
          />
          <view class="note-actions">
            <text class="note-btn cancel" @click="cancelEditNote">取消</text>
            <text class="note-btn save" @click="saveNote">保存</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useLearningStore } from '@/src/stores/learning'
import MeaningOptionCard from './MeaningOptionCard.vue'
import { generateMeaningOptions } from '@/src/utils/options'
import { speakEnglish, stopSpeech } from '@/src/utils/tts'
import type { WordEntry, ReviewResult } from '@/src/types/word'
import type { QuizState, MeaningOption } from '@/src/types/quiz'

const props = defineProps<{
  word: WordEntry
  wordList: WordEntry[]
  progressText?: string
}>()

const emit = defineEmits<{
  answered: [result: ReviewResult]
}>()

const store = useLearningStore()

const bookLabel = computed(() => (props.word.book === 'cet4' ? 'CET4' : 'CET6'))
const isFav = computed(() => store.isFavorite(props.word.id))

const quizState = reactive<QuizState>({
  options: [],
  selectedOptionId: null,
  answered: false,
  result: null
})

// Notes Logic
const isEditingNote = ref(false)
const noteText = ref('')
const existingNote = computed(() => {
  const key = `${props.word.book}:${props.word.id}`
  return store.records[key]?.note || ''
})

function startEditNote() {
  noteText.value = existingNote.value
  isEditingNote.value = true
}

function cancelEditNote() {
  isEditingNote.value = false
}

function saveNote() {
  store.saveNote(props.word.book, props.word.id, noteText.value.trim())
  isEditingNote.value = false
  uni.showToast({ title: '便签已保存', icon: 'success', duration: 500 })
}

watch(
  () => props.word.word,
  (newWord, oldWord) => {
    if (newWord) {
      initQuiz()
      isEditingNote.value = false // Reset note editing state
      if (newWord !== oldWord && store.settings.autoPlayWord) {
        setTimeout(() => {
          playWordAudio()
        }, 150)
      }
    }
  },
  { immediate: true }
)

function initQuiz() {
  quizState.options = generateMeaningOptions(props.word, props.wordList)
  quizState.selectedOptionId = null
  quizState.answered = false
  quizState.result = null
}

function handleOptionSelect(opt: MeaningOption) {
  if (quizState.answered) return

  quizState.answered = true
  quizState.selectedOptionId = opt.id
  
  if (opt.isCorrect) {
    quizState.result = 'correct'
    emit('answered', 'known')
  } else {
    quizState.result = 'wrong'
    emit('answered', 'uncertain')
  }

  playAudioAfterAnswer()
}

function revealAnswer() {
  if (quizState.answered) return
  
  quizState.answered = true
  quizState.selectedOptionId = null
  quizState.result = 'revealed'
  emit('answered', 'unknown')

  playAudioAfterAnswer()
}

function playAudioAfterAnswer() {
  setTimeout(() => {
    playWordAudio()
  }, 300)
}

function toggleFav() {
  store.toggleFavorite(props.word.id)
  uni.showToast({
    title: isFav.value ? '已收藏' : '已取消收藏',
    icon: 'none',
    duration: 500
  })
}

function _playAudio(text: string) {
  speakEnglish(text, store.settings)
}

function playWordAudio() {
  stopSpeech()
  _playAudio(props.word.word)
}

defineExpose({
  revealAnswer
})
</script>

<style scoped lang="scss">
@import '@/uni.scss';

.quiz-card {
  display: flex;
  flex-direction: column;
  padding: 40rpx 36rpx;
  min-height: 800rpx;
}

.quiz-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.quiz-card__header-right {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.quiz-card__book {
  display: inline-flex;
  border-radius: 8rpx;
  padding: 6rpx 16rpx;
  background: $primary-soft;
  color: $primary-strong;
  font-size: 24rpx;
  font-weight: 600;
}

.quiz-card__progress {
  color: $text-muted;
  font-size: 26rpx;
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
  background: $surface-muted;
  transition: opacity 0.2s;
  
  &:active {
    opacity: 0.6;
  }
}

.audio-btn {
  color: $primary-color;
  background: $surface-muted;
}

.quiz-card__main {
  margin-top: 40rpx;
  margin-bottom: 40rpx;
  text-align: center;
}

.quiz-card__word {
  display: block;
  color: $text-primary;
  font-size: 80rpx;
  font-weight: 700;
  line-height: 1.1;
  word-break: break-word;
}

.quiz-card__phonetic-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  margin-top: 16rpx;
}

.quiz-card__phonetic {
  color: $text-secondary;
  font-size: 32rpx;
  font-family: monospace;
}

.quiz-card__hint {
  display: block;
  margin-top: 24rpx;
  font-size: 28rpx;
  color: $primary-color;
  opacity: 0.8;
}

.quiz-card__options {
  margin-top: 20rpx;
  flex: 1;
}

.quiz-card__answer {
  margin-top: 40rpx;
  padding-top: 40rpx;
  border-top: 2rpx dashed $border-color;
  animation: fadeIn 0.4s ease;
}

.quiz-card__block,
.quiz-card__example,
.quiz-card__note {
  margin-top: 24rpx;
}

.quiz-card__label {
  display: block;
  margin-bottom: 12rpx;
  color: $text-muted;
  font-size: 24rpx;
  font-weight: 600;
}

.quiz-card__text,
.quiz-card__sentence,
.quiz-card__translation {
  display: block;
  color: $text-primary;
  font-size: 32rpx;
  line-height: 1.6;
}

.quiz-card__translation {
  margin-top: 8rpx;
  color: $text-secondary;
  font-size: 28rpx;
}

/* Notes Styles */
.note-display {
  background: $surface-muted;
  border-radius: 12rpx;
  padding: 24rpx;
  min-height: 80rpx;
  display: flex;
  align-items: flex-start;
}

.note-content {
  color: $text-primary;
  font-size: 28rpx;
  line-height: 1.5;
  white-space: pre-wrap;
}

.note-placeholder {
  color: $text-muted;
  font-size: 28rpx;
}

.note-edit {
  background: $surface-muted;
  border-radius: 12rpx;
  padding: 24rpx;
}

.note-input {
  width: 100%;
  font-size: 28rpx;
  color: $text-primary;
  line-height: 1.5;
  min-height: 120rpx;
  margin-bottom: 20rpx;
}

.note-actions {
  display: flex;
  justify-content: flex-end;
  gap: 32rpx;
}

.note-btn {
  font-size: 28rpx;
  font-weight: 600;
  padding: 8rpx 16rpx;
}

.note-btn.cancel {
  color: $text-secondary;
}

.note-btn.save {
  color: $primary-strong;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10rpx); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
