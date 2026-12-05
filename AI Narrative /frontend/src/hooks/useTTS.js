import { useCallback, useEffect, useRef, useState } from 'react';
import { API_BASE } from '../lib/api';

// Text-to-speech through the API's per-character voices. One clip at a time.
export function useTTS(scenarioId, speakerNameOf) {
  const audioRef = useRef(null);
  const tokenRef = useRef(0);
  const [status, setStatus] = useState('idle'); // idle | loading | speaking

  const stop = useCallback(() => {
    tokenRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setStatus('idle');
  }, []);

  useEffect(() => stop, [stop]);

  // Resolves true when the clip played to the end, false if stopped/failed.
  const speak = useCallback(async (text, characterKey) => {
    stop();
    if (!text?.trim()) return false;
    const token = tokenRef.current;
    const speaker = speakerNameOf?.(characterKey) ?? '';
    setStatus('loading');
    let blobUrl;
    try {
      const res = await fetch(`${API_BASE}/api/tts?text=${encodeURIComponent(text)}&speaker=${encodeURIComponent(speaker)}&scenario=${encodeURIComponent(scenarioId ?? '')}`);
      if (!res.ok) throw new Error('tts');
      blobUrl = URL.createObjectURL(await res.blob());
    } catch {
      if (token === tokenRef.current) setStatus('idle');
      return false;
    }
    if (token !== tokenRef.current) { URL.revokeObjectURL(blobUrl); return false; }
    const audio = new Audio(blobUrl);
    audioRef.current = audio;
    return new Promise((resolve) => {
      const done = (ok) => {
        URL.revokeObjectURL(blobUrl);
        if (audioRef.current === audio) { audioRef.current = null; setStatus('idle'); }
        resolve(ok && token === tokenRef.current);
      };
      audio.onended = () => done(true);
      audio.onerror = () => done(false);
      setStatus('speaking');
      audio.play().catch(() => done(false));
    });
  }, [stop, scenarioId, speakerNameOf]);

  return { status, speak, stop };
}
