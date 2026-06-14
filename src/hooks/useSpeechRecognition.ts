import { useState, useCallback, useEffect, useRef } from 'react';
import { SpeechRecognitionState } from '../types';

type SpeechRecognitionType = any;
type SpeechRecognitionEventType = any;
type SpeechRecognitionErrorEventType = any;

interface UseSpeechRecognitionOptions {
  /** 连续模式：每次识别完成后自动重新开始监听（纯语音控制用） */
  continuous?: boolean;
  /** 连续模式下自动重启的延迟（ms），默认 800 */
  autoRestartDelay?: number;
}

export const useSpeechRecognition = (options: UseSpeechRecognitionOptions = {}) => {
  const { continuous = false, autoRestartDelay = 800 } = options;

  const [state, setState] = useState<SpeechRecognitionState>({
    isListening: false,
    transcript: '',
    isFinished: false,
  });

  const recognitionRef = useRef<SpeechRecognitionType | null>(null);
  const continuousRef = useRef(continuous);
  continuousRef.current = continuous;
  const autoRestartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 保存 onResult 回调，供外部注册
  const onResultCallbackRef = useRef<((transcript: string) => void) | null>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'zh-CN';

      recognition.onstart = () => {
        setState((prev) => ({ ...prev, isListening: true, isFinished: false, error: undefined }));
      };

      recognition.onresult = (event: SpeechRecognitionEventType) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setState((prev) => ({ ...prev, transcript }));
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventType) => {
        setState((prev) => ({
          ...prev,
          isListening: false,
          isFinished: true,
          error: event.error === 'not-allowed' ? '请允许麦克风权限' : '语音识别错误',
        }));
        // 权限拒绝时不重试，其他错误尝试恢复
        if (continuousRef.current && event.error !== 'not-allowed') {
          scheduleAutoRestart();
        }
      };

      recognition.onend = () => {
        setState((prev) => {
          const newState = { ...prev, isListening: false, isFinished: true };
          // 在 setState 回调外触发，避免 React 批处理问题
          const transcript = prev.transcript;
          if (transcript.trim() && onResultCallbackRef.current) {
            setTimeout(() => onResultCallbackRef.current!(transcript), 0);
          }
          return newState;
        });
        // 连续模式：自动重新开始
        if (continuousRef.current) {
          scheduleAutoRestart();
        }
      };

      recognitionRef.current = recognition;

      return () => {
        recognition.abort();
        if (autoRestartTimerRef.current) {
          clearTimeout(autoRestartTimerRef.current);
        }
      };
    }

    return undefined;
  }, []);

  const scheduleAutoRestart = () => {
    if (autoRestartTimerRef.current) {
      clearTimeout(autoRestartTimerRef.current);
    }
    autoRestartTimerRef.current = setTimeout(() => {
      if (continuousRef.current && recognitionRef.current) {
        try {
          setState((prev) => ({ ...prev, transcript: '', isFinished: false }));
          recognitionRef.current.start();
        } catch {
          // 识别器可能处于不可 start 的状态，忽略
        }
      }
    }, autoRestartDelay);
  };

  const startListening = useCallback(() => {
    if (recognitionRef.current && !state.isListening) {
      setState((prev) => ({ ...prev, transcript: '', isFinished: false }));
      try {
        recognitionRef.current.start();
      } catch {
        // 已经在运行中
      }
    }
  }, [state.isListening]);

  const stopListening = useCallback(() => {
    if (autoRestartTimerRef.current) {
      clearTimeout(autoRestartTimerRef.current);
      autoRestartTimerRef.current = null;
    }
    if (recognitionRef.current && state.isListening) {
      recognitionRef.current.stop();
    }
  }, [state.isListening]);

  const resetTranscript = useCallback(() => {
    setState((prev) => ({ ...prev, transcript: '', isFinished: false }));
  }, []);

  /** 注册识别完成回调（语音输入确定后触发） */
  const onResult = useCallback((callback: (transcript: string) => void) => {
    onResultCallbackRef.current = callback;
  }, []);

  /** 暂停连续模式（处理指令期间暂停监听） */
  const pauseContinuous = useCallback(() => {
    if (autoRestartTimerRef.current) {
      clearTimeout(autoRestartTimerRef.current);
      autoRestartTimerRef.current = null;
    }
    if (recognitionRef.current && state.isListening) {
      recognitionRef.current.stop();
    }
  }, [state.isListening]);

  /** 恢复连续模式 */
  const resumeContinuous = useCallback(() => {
    if (continuousRef.current) {
      scheduleAutoRestart();
    }
  }, []);

  return {
    ...state,
    startListening,
    stopListening,
    resetTranscript,
    onResult,
    pauseContinuous,
    resumeContinuous,
    isSupported: !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition),
  };
};