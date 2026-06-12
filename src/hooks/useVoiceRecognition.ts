import { useState, useCallback, useEffect, useRef } from 'react'
import type { RecognitionStatus } from '../types'

interface SpeechRecognitionAlternative {
  transcript: string
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative
  length: number
}

interface SpeechRecognitionEvent {
  results: {
    [index: number]: SpeechRecognitionResult
    length: number
  }
}

interface SpeechRecognitionErrorEvent {
  error: string
}

type SpeechRecognition = {
  new (): SpeechRecognition
  continuous: boolean
  interimResults: boolean
  lang: string
  maxAlternatives: number
  onstart: (() => void) | null
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}

declare const webkitSpeechRecognition: SpeechRecognition

export function useVoiceRecognition(onResult: (text: string) => void) {
  const [status, setStatus] = useState<RecognitionStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const statusRef = useRef<RecognitionStatus>('idle')

  useEffect(() => {
    statusRef.current = status
  }, [status])

  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new webkitSpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = false
      recognition.lang = 'zh-CN'
      recognition.maxAlternatives = 1

      recognition.onstart = () => {
        setStatus('listening')
        setError(null)
      }

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const result = event.results[event.results.length - 1]
        const text = result[0].transcript.trim()
        if (text) {
          onResult(text)
        }
      }

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (event.error === 'aborted') {
          return
        }
        setStatus('error')
        if (event.error === 'not-allowed') {
          setError('请在浏览器设置中允许麦克风权限')
        } else if (event.error === 'no-speech') {
          setError('未检测到语音输入')
        } else if (event.error === 'audio-capture') {
          setError('无法访问麦克风设备')
        } else {
          setError(`语音识别错误: ${event.error}`)
        }
      }

      recognition.onend = () => {
        if (statusRef.current === 'listening') {
          recognition.start()
        } else {
          setStatus('idle')
        }
      }

      recognitionRef.current = recognition

      return () => {
        recognition.abort()
      }
    } else {
      setError('您的浏览器不支持语音识别功能')
    }
  }, [onResult])

  const startListening = useCallback(() => {
    if (recognitionRef.current && statusRef.current !== 'listening') {
      setStatus('listening')
      recognitionRef.current.start()
    }
  }, [])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.abort()
      setStatus('idle')
    }
  }, [])

  return {
    status,
    error,
    startListening,
    stopListening,
    isSupported: 'webkitSpeechRecognition' in window,
  }
}