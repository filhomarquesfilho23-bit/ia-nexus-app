import { useState, useRef, useEffect, useCallback } from 'react';
import { feedback } from './feedback';

// Extend Window interface for Web Speech API
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

export interface SpeechRecognitionOptions {
  continuous?: boolean;
  interimResults?: boolean;
  onInterimResult?: (interim: string) => void;
}

export interface UseSpeechRecognitionReturn {
  isListening: boolean;
  isSupported: boolean;
  errorMessage: string | null;
  isPermissionDenied: boolean;
  interimTranscript: string;
  startListening: (
    onResult: (transcript: string) => void,
    options?: SpeechRecognitionOptions
  ) => void;
  stopListening: () => void;
  toggleListening: (
    onResult: (transcript: string) => void,
    options?: SpeechRecognitionOptions
  ) => void;
  clearError: () => void;
  requestPermission: () => Promise<boolean>;
}

export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPermissionDenied, setIsPermissionDenied] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');

  const recognitionRef = useRef<any>(null);
  const onResultCallbackRef = useRef<((transcript: string) => void) | null>(null);
  const onInterimCallbackRef = useRef<((interim: string) => void) | null>(null);
  const lastOptionsRef = useRef<SpeechRecognitionOptions | undefined>(undefined);
  const hasRetriedMediaRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);

  const isSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const clearError = useCallback(() => {
    setErrorMessage(null);
    setIsPermissionDenied(false);
  }, []);

  // Passively clear errors if the user grants microphone permission in browser settings.
  // IMPORTANT: Never set isPermissionDenied = true on mount before the user taps a mic button.
  useEffect(() => {
    isMountedRef.current = true;
    let permStatus: PermissionStatus | null = null;

    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      try {
        navigator.permissions
          .query({ name: 'microphone' as PermissionName })
          .then((status) => {
            if (!isMountedRef.current) return;
            permStatus = status;
            if (status.state === 'granted') {
              setIsPermissionDenied(false);
              setErrorMessage(null);
            }

            status.onchange = () => {
              if (!isMountedRef.current) return;
              if (status.state === 'granted') {
                setIsPermissionDenied(false);
                setErrorMessage(null);
              }
            };
          })
          .catch(() => {
            // Some browsers (e.g. Safari/iOS) do not support querying 'microphone' permission
          });
      } catch {
        // Ignore unsupported Permissions API errors
      }
    }

    return () => {
      isMountedRef.current = false;
      if (permStatus) {
        permStatus.onchange = null;
      }
    };
  }, []);

  const abortCurrentInstance = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore cleanup errors
      }
      recognitionRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    setIsListening(false);
    setInterimTranscript('');
    feedback.feedback('click');
  }, []);

  // Explicit permission request method using getUserMedia
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        if (isMountedRef.current) {
          setIsPermissionDenied(false);
          setErrorMessage(null);
        }
        return true;
      } catch (err: any) {
        const name = String(err?.name || '');
        const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
        if (isMountedRef.current) {
          if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
            setIsPermissionDenied(true);
            setErrorMessage(
              isInIframe
                ? 'O microfone está restrito na tela de preview. Toque em "Nova Aba" ou "Liberar" para ativar.'
                : 'Permissão de microfone recusada. Toque em "Liberar" para ativar no navegador.'
            );
          } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
            setErrorMessage('Nenhum microfone encontrado neste dispositivo.');
          } else {
            setErrorMessage('Não foi possível ativar o microfone agora. Tente novamente.');
          }
        }
        return false;
      }
    }
    return false;
  }, []);

  const launchRecognition = useCallback(
    (options?: SpeechRecognitionOptions) => {
      abortCurrentInstance();

      const SpeechRecognitionClass =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognitionClass) {
        setErrorMessage('Reconhecimento de voz não suportado neste navegador.');
        return;
      }

      const recognition = new SpeechRecognitionClass();
      recognition.lang = 'pt-BR';
      recognition.continuous = Boolean(options?.continuous);
      recognition.interimResults =
        options?.interimResults !== undefined ? Boolean(options.interimResults) : true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (!isMountedRef.current) return;
        setIsListening(true);
        setIsPermissionDenied(false);
        setErrorMessage(null);
        feedback.feedback('launch');
      };

      recognition.onresult = (event: any) => {
        if (!isMountedRef.current) return;
        let interimText = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const resultItem = event.results[i];
          const text = resultItem[0]?.transcript || '';
          if (resultItem.isFinal) {
            finalText += (finalText ? ' ' : '') + text.trim();
          } else {
            interimText += (interimText ? ' ' : '') + text.trim();
          }
        }

        if (interimText) {
          setInterimTranscript(interimText);
          onInterimCallbackRef.current?.(interimText);
        }

        if (finalText) {
          setInterimTranscript('');
          onResultCallbackRef.current?.(finalText);
        }
      };

      recognition.onerror = (event: any) => {
        if (!isMountedRef.current) return;
        const errCode = String(event?.error || '').toLowerCase();
        setIsListening(false);
        setInterimTranscript('');

        if (errCode === 'aborted') {
          return;
        }

        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          // Automatically attempt native getUserMedia prompt once before showing any blocked notice
          if (
            !hasRetriedMediaRef.current &&
            typeof navigator !== 'undefined' &&
            navigator.mediaDevices?.getUserMedia
          ) {
            hasRetriedMediaRef.current = true;
            navigator.mediaDevices
              .getUserMedia({ audio: true })
              .then((stream) => {
                stream.getTracks().forEach((track) => track.stop());
                if (!isMountedRef.current) return;
                setIsPermissionDenied(false);
                setErrorMessage(null);
                // Retry recognition immediately now that microphone permission is granted
                try {
                  launchRecognition(lastOptionsRef.current);
                } catch {
                  setErrorMessage('Microfone liberado! Toque novamente no botão do microfone para falar.');
                }
              })
              .catch(() => {
                if (!isMountedRef.current) return;
                const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
                setIsPermissionDenied(true);
                setErrorMessage(
                  isInIframe
                    ? 'A tela de preview restringiu o microfone. Toque em "Nova Aba" para usar sua voz livremente.'
                    : 'Permissão do microfone não liberada no navegador. Toque em "Liberar" para ativar.'
                );
                feedback.feedback('click');
              });
            return;
          }

          const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
          setIsPermissionDenied(true);
          setErrorMessage(
            isInIframe
              ? 'A tela de preview restringiu o microfone. Toque em "Nova Aba" para usar sua voz livremente.'
              : 'Permissão do microfone não liberada no navegador. Toque em "Liberar" para ativar.'
          );
        } else if (errCode === 'no-speech') {
          setErrorMessage('Nenhuma fala detectada. Toque no microfone e fale um pouco mais perto.');
        } else if (errCode === 'network') {
          setErrorMessage('Conexão instável com o serviço de voz. Tente falar novamente.');
        } else if (errCode === 'audio-capture') {
          setErrorMessage('Nenhum microfone ativo encontrado neste aparelho.');
        } else {
          setErrorMessage('Não foi possível captar o áudio agora. Tente tocar no microfone novamente.');
        }

        feedback.feedback('click');
      };

      recognition.onend = () => {
        if (!isMountedRef.current) return;
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      // CRITICAL: recognition.start() must be called synchronously inside user click gesture
      recognition.start();
    },
    [abortCurrentInstance]
  );

  const startListening = useCallback(
    (
      onResult: (transcript: string) => void,
      options?: SpeechRecognitionOptions
    ) => {
      clearError();
      setInterimTranscript('');
      onResultCallbackRef.current = onResult;
      onInterimCallbackRef.current = options?.onInterimResult || null;
      lastOptionsRef.current = options;
      hasRetriedMediaRef.current = false;

      if (!isSupported) {
        setErrorMessage('Reconhecimento de voz não suportado neste navegador. Use Chrome, Edge ou Safari.');
        feedback.feedback('click');
        return;
      }

      try {
        launchRecognition(options);
      } catch (startErr: any) {
        setIsListening(false);
        setInterimTranscript('');
        const errStr = String(startErr?.name || startErr?.message || startErr || '').toLowerCase();

        if (errStr.includes('already started')) {
          return;
        }

        if (
          errStr.includes('notallowed') ||
          errStr.includes('permission') ||
          errStr.includes('denied') ||
          errStr.includes('not-allowed')
        ) {
          const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
          setIsPermissionDenied(true);
          setErrorMessage(
            isInIframe
              ? 'A tela de preview restringiu o microfone. Toque em "Nova Aba" para usar sua voz livremente.'
              : 'Permissão do microfone não liberada no navegador. Toque em "Liberar" para ativar.'
          );
        } else {
          setErrorMessage('Não foi possível iniciar o microfone. Tente tocar novamente.');
        }
        feedback.feedback('click');
      }
    },
    [isSupported, clearError, launchRecognition]
  );

  const toggleListening = useCallback(
    (
      onResult: (transcript: string) => void,
      options?: SpeechRecognitionOptions
    ) => {
      if (isListening) {
        stopListening();
      } else {
        startListening(onResult, options);
      }
    },
    [isListening, startListening, stopListening]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortCurrentInstance();
    };
  }, [abortCurrentInstance]);

  return {
    isListening,
    isSupported,
    errorMessage,
    isPermissionDenied,
    interimTranscript,
    startListening,
    stopListening,
    toggleListening,
    clearError,
    requestPermission,
  };
}
