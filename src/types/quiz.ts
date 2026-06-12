export interface MeaningOption {
  id: string
  text: string
  wordId: string
  isCorrect: boolean
}

export type QuizResult = 'correct' | 'wrong' | 'revealed' | null

export interface QuizState {
  options: MeaningOption[]
  selectedOptionId: string | null
  answered: boolean
  result: QuizResult
}
