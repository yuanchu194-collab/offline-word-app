export function normalizeAnswer(answer: string): string {
  return (answer || '').toLowerCase().trim()
}

export function maskExample(exampleEn: string, word: string): string {
  if (!exampleEn || !word) return exampleEn || ''
  
  try {
    // \b matches word boundaries, [a-z]* catches simple suffixes (s, ed, ing)
    const regex = new RegExp(`\\b${word}[a-z]*\\b`, 'gi')
    let masked = exampleEn.replace(regex, '______')
    
    // Fallback if the regex didn't catch it
    if (masked === exampleEn) {
       const simpleRegex = new RegExp(word, 'gi')
       masked = exampleEn.replace(simpleRegex, '______')
    }
    return masked
  } catch (e) {
    return exampleEn.replace(word, '______')
  }
}

export function checkSpelling(input: string, word: string): boolean {
  return normalizeAnswer(input) === normalizeAnswer(word)
}

/**
 * Returns a hint string of the same length as the word.
 * Empty spaces mean "no hint for this character".
 */
export function getHint(word: string, level: number): string {
  if (!word) return ''
  const w = word.trim()
  
  if (level === 1) {
    return w.charAt(0) + ' '.repeat(Math.max(0, w.length - 1))
  }
  
  if (level >= 2) {
    let hintStr = ''
    for (let i = 0; i < w.length; i++) {
      if (i === 0 || i === w.length - 1 || i % 3 === 0) {
        hintStr += w.charAt(i)
      } else {
        hintStr += ' '
      }
    }
    return hintStr
  }
  return ''
}
