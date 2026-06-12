import { defineStore } from 'pinia'
import { bookSummaries, getWordById, wordBooks } from '@/src/data'
import type { WordBookId, WordEntry, LearningStateSnapshot } from '@/src/types/word'
import type { StudyRecord, DailyStat, StudySettings, StudySession, RecognitionResult, RecallResult, SpellingResult } from '@/src/types/study'
import { calculateNextReviewTime } from '@/src/utils/review'

const STORAGE_KEY = 'word_app_state_v1'

function todayKey(timestamp = Date.now()) {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function diffCalendarDays(fromDate: string, toDate: string) {
  const DAY_MS = 24 * 60 * 60 * 1000
  const from = new Date(`${fromDate}T00:00:00`).getTime()
  const to = new Date(`${toDate}T00:00:00`).getTime()
  return Math.round((to - from) / DAY_MS)
}

function storageKey(book: WordBookId, wordId: string) {
  return `${book}:${wordId}`
}

function createInitialSnapshot(): LearningStateSnapshot {
  return {
    selectedBook: 'cet4',
    records: {},
    dailyStats: {},
    lastStudyDate: '',
    streakDays: 0,
    favorites: [],
    settings: {
      autoPlayWord: true,
      autoPlayExample: false,
      playSpeed: 'normal',
      dailyNewWordTarget: 20,
      groupSize: 20,
      enableSpellingRound: true
    },
    currentStudySession: null
  }
}

export const useLearningStore = defineStore('learning', {
  state: () => ({
    ...createInitialSnapshot(),
    now: Date.now(),
    loaded: false
  }),

  getters: {
    currentBookWords(state) {
      return wordBooks[state.selectedBook]
    },

    currentBookSummary(state) {
      return bookSummaries.find((book) => book.id === state.selectedBook) || bookSummaries[0]
    },

    todayStats(state) {
      return state.dailyStats[todayKey(state.now)] || { newLearned: 0, reviewed: 0 }
    },

    masteredCount(state) {
      return Object.values(state.records).filter((record) => record.knownStreak >= 3).length
    },

    learnedCount(state) {
      return Object.keys(state.records).length
    },

    favoriteCount(state) {
      return state.favorites.length
    },

    weakCount(state) {
      return Object.values(state.records).filter((record) => {
        return record.lastResult !== 'known' || record.knownStreak === 0
      }).length
    },

    dueReviewRecords(state) {
      return Object.values(state.records)
        .filter((record) => record.nextReviewAt <= state.now)
        .sort((a, b) => a.nextReviewAt - b.nextReviewAt)
    },

    dueReviewWords(): WordEntry[] {
      return this.dueReviewRecords
        .map((record) => getWordById(record.book, record.wordId))
        .filter((word): word is WordEntry => Boolean(word))
    },

    pendingReviewCount(): number {
      return this.dueReviewRecords.length
    },

    learnedInCurrentBook(state) {
      return wordBooks[state.selectedBook].filter((word) => state.records[storageKey(word.book, word.id)]).length
    }
  },

  actions: {
    load() {
      if (this.loaded) return

      try {
        const stored = uni.getStorageSync(STORAGE_KEY)
        if (stored && typeof stored === 'object') {
          this.selectedBook = stored.selectedBook || 'cet4'
          this.records = stored.records || {}
          
          // Data migration for DailyStat and Settings
          this.dailyStats = {}
          if (stored.dailyStats) {
            for (const [k, v] of Object.entries<any>(stored.dailyStats)) {
              this.dailyStats[k] = {
                newLearned: v.newLearned ?? v.learned ?? 0,
                reviewed: v.reviewed ?? 0
              }
            }
          }

          this.lastStudyDate = stored.lastStudyDate || ''
          this.streakDays = stored.streakDays || 0
          this.favorites = stored.favorites || []
          
          const defaultSettings = createInitialSnapshot().settings
          this.settings = { ...defaultSettings, ...(stored.settings || {}) }
          // Migrate old dailyGoal to new formats
          if (stored.settings?.dailyGoal && !stored.settings?.dailyNewWordTarget) {
            this.settings.dailyNewWordTarget = stored.settings.dailyGoal
            this.settings.groupSize = stored.settings.dailyGoal
          }

          this.currentStudySession = stored.currentStudySession || null
        }
      } catch (error) {
        console.warn('Failed to load learning state', error)
      } finally {
        this.loaded = true
        this.refreshNow()
      }
    },

    save() {
      const snapshot: LearningStateSnapshot = {
        selectedBook: this.selectedBook,
        records: this.records,
        dailyStats: this.dailyStats,
        lastStudyDate: this.lastStudyDate,
        streakDays: this.streakDays,
        favorites: this.favorites,
        settings: this.settings,
        currentStudySession: this.currentStudySession
      }
      uni.setStorageSync(STORAGE_KEY, snapshot)
    },

    refreshNow() {
      this.now = Date.now()
    },

    selectBook(book: WordBookId) {
      this.load()
      if (this.currentStudySession && this.selectedBook !== book) {
        // If switching book, clear the current session
        this.currentStudySession = null
      }
      this.selectedBook = book
      this.save()
    },

    updateSettings(partial: Partial<StudySettings>) {
      this.load()
      this.settings = { ...this.settings, ...partial }
      this.save()
    },

    toggleFavorite(id: string) {
      this.load()
      const index = this.favorites.indexOf(id)
      if (index === -1) {
        this.favorites.push(id)
      } else {
        this.favorites.splice(index, 1)
      }
      this.save()
    },

    isFavorite(id: string) {
      return this.favorites.includes(id)
    },

    saveNote(book: WordBookId, wordId: string, note: string) {
      this.load()
      const record = this.records[storageKey(book, wordId)]
      if (!record) return

      if (note) {
        record.note = note
      } else {
        delete record.note
      }
      this.save()
    },

    incrementDailyStat(type: 'newLearned' | 'reviewed') {
      const dateKey = todayKey(this.now)
      if (!this.dailyStats[dateKey]) {
        this.dailyStats[dateKey] = { newLearned: 0, reviewed: 0 }
      }
      this.dailyStats[dateKey][type]++
      this.updateStreak(dateKey)
    },

    updateStreak(dateKey: string) {
      if (!this.lastStudyDate) {
        this.streakDays = 1
      } else if (this.lastStudyDate === dateKey) {
        this.streakDays = Math.max(this.streakDays, 1)
      } else if (diffCalendarDays(this.lastStudyDate, dateKey) === 1) {
        this.streakDays += 1
      } else {
        this.streakDays = 1
      }
      this.lastStudyDate = dateKey
    },

    // ==========================================
    // Session Management (Group Learning)
    // ==========================================
    startStudySession() {
      this.load()
      this.refreshNow()

      const words = wordBooks[this.selectedBook]
      // Pick unstudied words
      const unstudied = words.filter((w) => !this.records[storageKey(w.book, w.id)])
      
      if (unstudied.length === 0) {
        this.currentStudySession = null
        return false // No more words
      }

      const takeCount = Math.min(this.settings.groupSize, unstudied.length)
      const group = unstudied.slice(0, takeCount)

      this.currentStudySession = {
        id: `session_${this.now}`,
        book: this.selectedBook,
        wordIds: group.map(w => w.id),
        currentRound: 'recognition',
        currentIndex: 0,
        startedAt: this.now,
        roundResults: {
          recognition: {},
          recall: {},
          spelling: {}
        }
      }
      this.save()
      return true
    },

    submitRecognitionResult(wordId: string, result: RecognitionResult) {
      if (!this.currentStudySession) return
      this.currentStudySession.roundResults.recognition[wordId] = result
      this.save()
    },

    submitRecallResult(wordId: string, result: RecallResult) {
      if (!this.currentStudySession) return
      this.currentStudySession.roundResults.recall[wordId] = result
      this.save()
    },

    submitSpellingResult(wordId: string, result: SpellingResult) {
      if (!this.currentStudySession) return
      this.currentStudySession.roundResults.spelling[wordId] = result
      this.save()
    },

    proceedToNextRound() {
      if (!this.currentStudySession) return
      const s = this.currentStudySession

      s.currentIndex = 0
      
      if (s.currentRound === 'recognition') {
        s.currentRound = 'recall'
      } else if (s.currentRound === 'recall') {
        if (this.settings.enableSpellingRound) {
          s.currentRound = 'spelling'
        } else {
          s.currentRound = 'completed'
          this.finishStudySession()
        }
      } else if (s.currentRound === 'spelling') {
        s.currentRound = 'completed'
        this.finishStudySession()
      }
      this.save()
    },

    finishStudySession() {
      if (!this.currentStudySession) return
      this.refreshNow()
      const s = this.currentStudySession
      s.completedAt = this.now

      // Commit to records
      for (const wordId of s.wordIds) {
        const key = storageKey(s.book, wordId)
        const recResult = s.roundResults.recognition[wordId]
        const recallResult = s.roundResults.recall[wordId] || 'unknown'
        const spellResult = s.roundResults.spelling[wordId]

        this.records[key] = {
          wordId,
          book: s.book,
          learnedAt: this.now,
          lastReviewedAt: this.now,
          nextReviewAt: calculateNextReviewTime(recallResult, spellResult),
          lastResult: recallResult,
          recognitionResult: recResult,
          recallResult: recallResult,
          spellingResult: spellResult,
          reviewCount: 1,
          knownStreak: recallResult === 'known' ? 1 : 0,
          isFavorite: this.isFavorite(wordId)
        }
        
        this.incrementDailyStat('newLearned')
      }
      this.save()
    },

    clearCurrentSession() {
      this.currentStudySession = null
      this.save()
    },

    // ==========================================
    // Review System
    // ==========================================
    recordReviewResult(book: WordBookId, wordId: string, result: RecallResult) {
      this.load()
      this.refreshNow()

      const key = storageKey(book, wordId)
      const record = this.records[key]
      if (!record) return

      record.lastReviewedAt = this.now
      record.nextReviewAt = calculateNextReviewTime(result)
      record.lastResult = result
      record.reviewCount += 1
      
      if (result === 'known') {
        record.knownStreak += 1
      } else {
        record.knownStreak = 0
      }

      this.incrementDailyStat('reviewed')
      this.save()
    },

    recordSpellingPracticeResult(book: WordBookId, wordId: string, result: SpellingResult) {
      this.load()
      this.refreshNow()

      const key = storageKey(book, wordId)
      const record = this.records[key]
      if (!record) return

      const recallResult: RecallResult = result === 'correct' ? 'known' : 'unknown'

      record.lastReviewedAt = this.now
      record.nextReviewAt = calculateNextReviewTime(recallResult, result)
      record.lastResult = recallResult
      record.spellingResult = result
      record.reviewCount += 1

      if (result === 'correct') {
        record.knownStreak += 1
      } else {
        record.knownStreak = 0
      }

      this.incrementDailyStat('reviewed')
      this.save()
    },

    clearAll() {
      const initial = createInitialSnapshot()
      this.selectedBook = initial.selectedBook
      this.records = initial.records
      this.dailyStats = initial.dailyStats
      this.lastStudyDate = initial.lastStudyDate
      this.streakDays = initial.streakDays
      this.favorites = initial.favorites
      this.settings = initial.settings
      this.currentStudySession = null
      this.now = Date.now()
      this.loaded = true
      uni.removeStorageSync(STORAGE_KEY)
    }
  }
})
