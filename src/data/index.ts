import cet4Json from './cet4.json'
import cet6Json from './cet6.json'
import type { WordBookId, WordBookSummary, WordEntry } from '@/src/types/word'

const cet4 = cet4Json as WordEntry[]
const cet6 = cet6Json as WordEntry[]

export const wordBooks: Record<WordBookId, WordEntry[]> = {
  cet4,
  cet6
}

export const bookSummaries: WordBookSummary[] = [
  {
    id: 'cet4',
    title: 'CET4',
    subtitle: '大学英语四级核心词书',
    total: cet4.length
  },
  {
    id: 'cet6',
    title: 'CET6',
    subtitle: '大学英语六级核心词书',
    total: cet6.length
  }
]

export function getWordById(book: WordBookId, wordId: string) {
  return wordBooks[book].find((item) => item.id === wordId)
}
