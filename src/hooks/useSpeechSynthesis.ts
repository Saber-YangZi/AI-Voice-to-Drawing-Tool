/**
 * 语音合成（TTS）Hook —— 为纯语音控制提供语音反馈
 * 封装 Web Speech API 的 speechSynthesis 接口
 */

import { useState, useCallback, useRef, useEffect } from 'react';

interface SpeakOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  lang?: string;
}

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported] = useState(
    typeof window !== 'undefined' && 'speechSynthesis' in window,
  );
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // 组件卸载时停止播报
  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  const speak = useCallback(
    (text: string, options: SpeakOptions = {}): Promise<void> => {
      return new Promise((resolve) => {
        if (!isSupported) {
          console.warn('⚠️ 当前浏览器不支持语音合成');
          resolve();
          return;
        }

        window.speechSynthesis.cancel();

        const { rate = 1.0, pitch = 1.0, volume = 1.0, lang = 'zh-CN' } = options;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = rate;
        utterance.pitch = pitch;
        utterance.volume = volume;
        utterance.lang = lang;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
          setIsSpeaking(false);
          resolve();
        };
        utterance.onerror = (e) => {
          console.warn('⚠️ TTS 播报出错:', e.error);
          setIsSpeaking(false);
          resolve();
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      });
    },
    [isSupported],
  );

  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [isSupported]);

  return { speak, stop, isSpeaking, isSupported };
}
