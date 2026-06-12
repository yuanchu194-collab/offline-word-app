import type { StudySettings } from '@/src/types/study'

const speedRateMap: Record<StudySettings['playSpeed'], number> = {
  slow: 0.75,
  normal: 1,
  fast: 1.25
}

interface SpeechOptions {
  showError?: boolean
}

let androidTts: any = null
let androidReady = false
let pendingAndroidSpeech: { text: string; rate: number } | null = null

function getRate(settings?: StudySettings) {
  return speedRateMap[settings?.playSpeed || 'normal'] || 1
}

function getPlusRuntime() {
  if (typeof plus === 'undefined') return null
  return plus
}

function stopAndroidSpeech() {
  try {
    androidTts?.stop?.()
  } catch (error) {
    console.warn('Failed to stop Android TTS', error)
  }
}

function runAndroidSpeech(text: string, rate: number) {
  const runtime = getPlusRuntime()
  if (!runtime?.android || !androidTts || !androidReady) return false

  try {
    const TextToSpeech = runtime.android.importClass('android.speech.tts.TextToSpeech')
    androidTts.setSpeechRate(rate)

    try {
      androidTts.speak(text, TextToSpeech.QUEUE_FLUSH, null, `word-app-${Date.now()}`)
    } catch {
      androidTts.speak(text, TextToSpeech.QUEUE_FLUSH, null)
    }

    return true
  } catch (error) {
    console.warn('Android TTS speak failed', error)
    return false
  }
}

function ensureAndroidTts(text: string, rate: number) {
  const runtime = getPlusRuntime()
  if (!runtime?.android) return false

  if (androidTts) {
    if (androidReady) return runAndroidSpeech(text, rate)
    pendingAndroidSpeech = { text, rate }
    return true
  }

  try {
    const TextToSpeech = runtime.android.importClass('android.speech.tts.TextToSpeech')
    const Locale = runtime.android.importClass('java.util.Locale')
    const mainActivity = runtime.android.runtimeMainActivity()

    const listener = runtime.android.implements('android.speech.tts.TextToSpeech$OnInitListener', {
      onInit(status: number) {
        androidReady = status === TextToSpeech.SUCCESS || status === 0
        if (!androidReady) return

        try {
          androidTts.setLanguage(Locale.US)
        } catch (error) {
          console.warn('Failed to set Android TTS language', error)
        }

        if (pendingAndroidSpeech) {
          const pending = pendingAndroidSpeech
          pendingAndroidSpeech = null
          runAndroidSpeech(pending.text, pending.rate)
        }
      }
    })

    androidTts = new TextToSpeech(mainActivity, listener)
    pendingAndroidSpeech = { text, rate }
    return true
  } catch (error) {
    console.warn('Android TTS init failed', error)
    androidTts = null
    androidReady = false
    pendingAndroidSpeech = null
    return false
  }
}

function speakWithWebSpeech(text: string, rate: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = rate
  window.speechSynthesis.speak(utterance)
  return true
}

export function stopSpeech() {
  stopAndroidSpeech()
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

export function speakEnglish(text: string, settings?: StudySettings, options: SpeechOptions = {}) {
  const content = text.trim()
  if (!content) return false

  const rate = getRate(settings)
  stopSpeech()

  if (ensureAndroidTts(content, rate)) return true
  if (speakWithWebSpeech(content, rate)) return true

  if (options.showError !== false) {
    uni.showToast({ title: '当前设备不支持本地发音', icon: 'none' })
  }
  return false
}
