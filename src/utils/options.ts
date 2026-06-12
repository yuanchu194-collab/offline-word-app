import type { WordEntry } from '@/src/types/word'
import type { MeaningOption } from '@/src/types/quiz'

/**
 * Shuffle an array in-place using Fisher-Yates algorithm
 */
export function shuffle<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * Generate meaning options for the quiz
 * @param currentWord The word being tested
 * @param wordList The list of all words in the current book to pick distractors from
 * @returns Array of options, including 1 correct and up to 3 distractors, shuffled
 */
export function generateMeaningOptions(currentWord: WordEntry, wordList: WordEntry[]): MeaningOption[] {
  const options: MeaningOption[] = []

  // 1. Add correct option
  options.push({
    id: currentWord.id,
    text: currentWord.translation,
    wordId: currentWord.id,
    isCorrect: true
  })

  // 2. Filter available distractors
  const availableWords = wordList.filter(
    (w) => w.id !== currentWord.id && w.translation !== currentWord.translation
  )

  // 3. Shuffle and pick distractors
  const shuffledAvailable = shuffle(availableWords)
  let distractorCount = 0

  for (const w of shuffledAvailable) {
    if (distractorCount >= 3) break

    // Ensure translation is not already in options (to avoid duplicate texts)
    if (!options.some((opt) => opt.text === w.translation)) {
      options.push({
        id: w.id,
        text: w.translation,
        wordId: w.id,
        isCorrect: false
      })
      distractorCount++
    }
  }

  // 4. Return shuffled final options
  return shuffle(options)
}
