import { useEffect, useRef, useState } from 'react';

/**
 * Speech to text for one field, started from a tap. Typing always stays
 * available: the control hides itself when the browser has no speech service.
 */
export default function useDictation(onText) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  useEffect(() => {
    setSupported(!!(window.SpeechRecognition || window.webkitSpeechRecognition));
    return () => {
      try { recRef.current?.abort?.(); } catch { /* already stopped */ }
    };
  }, []);

  const start = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;
    const rec = new Recognition();
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event) => {
      let text = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) text += event.results[i][0].transcript;
      }
      if (text.trim()) onText(text.trim());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const stop = () => {
    try { recRef.current?.stop(); } catch { /* already stopped */ }
    setListening(false);
  };

  return { supported, listening, toggle: () => (listening ? stop() : start()) };
}