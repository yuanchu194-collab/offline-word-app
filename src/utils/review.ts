import type { RecallResult, SpellingResult } from '../types/study'

const DAY_MS = 24 * 60 * 60 * 1000
const TEN_MINUTES_MS = 10 * 60 * 1000

export function calculateNextReviewTime(recall: RecallResult, spelling?: SpellingResult): number {
  const now = Date.now()
  
  if (spelling === 'wrong') {
    return now + DAY_MS
  }
  
  if (recall === 'known') {
    return now + 3 * DAY_MS
  }
  
  if (recall === 'vague') {
    return now + DAY_MS
  }
  
  // unknown
  return now + TEN_MINUTES_MS
}
