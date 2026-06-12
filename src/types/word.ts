export type WordBookId = 'cet4' | 'cet6'

export type ReviewResult = 'known' | 'uncertain' | 'unknown'

export interface WordEntry {
  id: string
  book: WordBookId
  word: string
  phonetic: string
  translation: string
  definition: string
  exampleEn: string
  exampleZh: string
}

import type { StudyRecord, DailyStat, StudySettings, StudySession } from './study'

export interface LearningStateSnapshot {
  selectedBook: WordBookId
  records: Record<string, StudyRecord>
  dailyStats: Record<string, DailyStat>
  lastStudyDate: string
  streakDays: number
  favorites: string[]
  settings: StudySettings
  currentStudySession: StudySession | null
}

export interface WordBookSummary {
  id: WordBookId
  title: string
  subtitle: string
  total: number
}
