import type { WordBookId } from './word'

export type StudyRound = 'recognition' | 'recall' | 'spelling' | 'completed'

export type RecognitionResult = 'correct' | 'wrong' | 'skipped'
export type RecallResult = 'known' | 'vague' | 'unknown'
export type SpellingResult = 'correct' | 'wrong' | 'skipped'

export interface StudySession {
  id: string
  book: WordBookId
  wordIds: string[]
  currentRound: StudyRound
  currentIndex: number
  startedAt: number
  completedAt?: number
  roundResults: {
    recognition: Record<string, RecognitionResult>
    recall: Record<string, RecallResult>
    spelling: Record<string, SpellingResult>
  }
}

export interface StudyRecord {
  wordId: string
  book: WordBookId
  learnedAt: number
  lastReviewedAt: number
  nextReviewAt: number
  lastResult: RecallResult | 'unknown'
  recognitionResult?: RecognitionResult
  recallResult?: RecallResult
  spellingResult?: SpellingResult
  reviewCount: number
  knownStreak: number
  isFavorite: boolean
  note?: string
}

export interface StudySettings {
  autoPlayWord: boolean
  autoPlayExample: boolean
  playSpeed: 'slow' | 'normal' | 'fast'
  dailyNewWordTarget: number
  groupSize: number
  enableSpellingRound: boolean
}

export interface DailyStat {
  newLearned: number
  reviewed: number
}
