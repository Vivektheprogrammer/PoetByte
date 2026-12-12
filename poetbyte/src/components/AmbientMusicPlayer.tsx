'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { FaVolumeHigh, FaVolumeXmark, FaMusic, FaShuffle } from 'react-icons/fa6';
import { MUSIC_TRACKS, getRandomTrackIndex } from '@/lib/musicTracks';

const STORAGE_KEY = 'poetbyte_music_muted';
const TARGET_VOLUME = 0.45;

interface AmbientMusicPlayerProps {
  /** Controls whether reading music should play (e.g., while reader is open). */
  active?: boolean;
  /** Used to pick a fresh random track whenever a different poem is opened. */
  poemId?: string;
}

export default function AmbientMusicPlayer({ active = true, poemId }: AmbientMusicPlayerProps) {
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [needsInteraction, setNeedsInteraction] = useState<boolean>(false);
  const [trackIndex, setTrackIndex] = useState<number>(() => getRandomTrackIndex());
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [alignRight, setAlignRight] = useState<boolean>(false);

  const audioCacheRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const isMutedRef = useRef<boolean>(false);
  const activeRef = useRef<boolean>(active);
  const playAttemptRef = useRef<number>(0);
  const quickFadeRef = useRef<boolean>(false);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const getOrCreateAudio = useCallback((src: string) => {
    let el = audioCacheRef.current.get(src);
    if (!el) {
      el = new Audio(src);
      el.loop = true;
      el.preload = 'auto';
      audioCacheRef.current.set(src, el);
    }
    return el;
  }, []);

  const preloadOtherTracks = useCallback(
    (currentSrc: string) => {
      for (const track of MUSIC_TRACKS) {
        if (track.src !== currentSrc) {
          getOrCreateAudio(track.src);
        }
      }
    },
    [getOrCreateAudio]
  );

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (audio: HTMLAudioElement, target: number, durationMs: number, onComplete?: () => void) => {
      clearFade();
      const startVol = audio.volume;
      const steps = 12;
      const stepTime = Math.max(16, Math.floor(durationMs / steps));
      let currentStep = 0;

      fadeTimerRef.current = setInterval(() => {
        currentStep += 1;
        const progress = Math.min(1, currentStep / steps);
        audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * progress));

        if (progress >= 1) {
          clearFade();
          onComplete?.();
        }
      }, stepTime);
    },
    [clearFade]
  );

  const stopAudio = useCallback(() => {
    playAttemptRef.current += 1;
    clearFade();
    const audio = currentAudioRef.current;
    if (audio) {
      audio.pause();
      audio.volume = 0;
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore if metadata isn't loaded yet
      }
    }
    setIsPlaying(false);
  }, [clearFade]);

  const playAudio = useCallback(
    async (fastFade = false) => {
      const audio = currentAudioRef.current;
      if (!audio || !activeRef.current || isMutedRef.current) return false;

      const attemptId = ++playAttemptRef.current;

      try {
        audio.volume = fastFade ? 0.15 : 0.02;
        await audio.play();

        if (attemptId !== playAttemptRef.current || !activeRef.current || isMutedRef.current) {
          audio.pause();
          audio.volume = 0;
          return false;
        }

        fadeTo(audio, TARGET_VOLUME, fastFade ? 350 : 1200);
        setIsPlaying(true);
        setNeedsInteraction(false);

        // Preload sibling tracks once the active track is playing smoothly
        preloadOtherTracks(audio.src);
        return true;
      } catch {
        if (attemptId === playAttemptRef.current) {
          setIsPlaying(false);
          setNeedsInteraction(true);
        }
        return false;
      }
    },
    [fadeTo, preloadOtherTracks]
  );

  // Pick a random track whenever a poem is opened or changed
  useEffect(() => {
    if (!active || MUSIC_TRACKS.length === 0) return;
    quickFadeRef.current = false;
    setTrackIndex((prev) => getRandomTrackIndex(prev));
  }, [active, poemId]);

  // Close track selector menu on outside click/tap or scroll
  useEffect(() => {
    if (!isMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleScroll = () => {
      setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      window.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, [isMenuOpen]);

  // Load mute preference and manage playback lifecycle
  useEffect(() => {
    const savedMute = localStorage.getItem(STORAGE_KEY);
    const initiallyMuted = savedMute === 'true';
    setIsMuted(initiallyMuted);
    isMutedRef.current = initiallyMuted;

    if (!active) {
      stopAudio();
      setIsMenuOpen(false);
      return;
    }

    const track = MUSIC_TRACKS[trackIndex];
    if (!track) return;

    // Pause previous cached track if switching
    if (currentAudioRef.current && !currentAudioRef.current.src.endsWith(track.src)) {
      currentAudioRef.current.pause();
      currentAudioRef.current.volume = 0;
    }

    currentAudioRef.current = getOrCreateAudio(track.src);

    if (initiallyMuted) {
      stopAudio();
      return;
    }

    const useFastFade = quickFadeRef.current;
    quickFadeRef.current = false;

    let cancelled = false;
    let interactionListenerAttached = false;

    const handleFirstInteraction = async () => {
      if (isMutedRef.current || !activeRef.current || cancelled) return;
      const ok = await playAudio(useFastFade);
      if (ok && interactionListenerAttached) {
        window.removeEventListener('pointerdown', handleFirstInteraction);
        window.removeEventListener('keydown', handleFirstInteraction);
        interactionListenerAttached = false;
      }
    };

    playAudio(useFastFade).then((started) => {
      if (started || cancelled || !activeRef.current) return;
      interactionListenerAttached = true;
      window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
      window.addEventListener('keydown', handleFirstInteraction, { passive: true });
    });

    return () => {
      cancelled = true;
      if (interactionListenerAttached) {
        window.removeEventListener('pointerdown', handleFirstInteraction);
        window.removeEventListener('keydown', handleFirstInteraction);
      }
      stopAudio();
    };
  }, [active, trackIndex, getOrCreateAudio, playAudio, stopAudio]);

  // Release cached audio elements on unmount
  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      stopAudio();
      cache.forEach((audio) => {
        audio.pause();
        audio.src = '';
      });
      cache.clear();
      currentAudioRef.current = null;
    };
  }, [stopAudio]);

  // Pause gently when tab is hidden, resume when visible
  useEffect(() => {
    const handleVisibility = () => {
      const audio = currentAudioRef.current;
      if (!audio || !activeRef.current) return;

      if (document.visibilityState === 'hidden') {
        fadeTo(audio, 0, 350, () => {
          audio.pause();
          setIsPlaying(false);
        });
      } else if (!isMutedRef.current) {
        playAudio(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [fadeTo, playAudio]);

  const toggleMute = async () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;
    localStorage.setItem(STORAGE_KEY, String(nextMuted));

    const audio = currentAudioRef.current;
    if (!nextMuted) {
      await playAudio(true);
    } else if (audio) {
      fadeTo(audio, 0, 300, () => {
        audio.pause();
        setIsPlaying(false);
      });
    }
  };

  const selectTrack = (index: number) => {
    quickFadeRef.current = true;
    setTrackIndex(index);
    setIsMenuOpen(false);
    if (isMuted) {
      setIsMuted(false);
      isMutedRef.current = false;
      localStorage.setItem(STORAGE_KEY, 'false');
    }
  };

  const shuffleTrack = () => {
    selectTrack(getRandomTrackIndex(trackIndex));
  };

  const currentTrack = MUSIC_TRACKS[trackIndex] ?? MUSIC_TRACKS[0];

  return (
    <div ref={menuRef} className="relative inline-flex items-center min-w-0 max-w-full">
      <div
        className={`inline-flex items-center min-w-0 max-w-full rounded-lg border text-[10px] sm:text-xs font-serif font-semibold transition-all ${
          isMuted
            ? 'bg-[#1d120c] border-[#dfa84a]/20 text-[#b8a690]'
            : 'bg-[#2c1a11] border-[#dfa84a]/40 text-[#f9e29d] shadow-[0_0_12px_rgba(223,168,74,0.18)]'
        }`}
      >
        {/* Mute / Unmute Button */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute reading music' : 'Mute reading music'}
          title={
            isMuted
              ? 'Play reading music'
              : needsInteraction
                ? 'Tap to play reading music'
                : 'Mute reading music'
          }
          className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-1 hover:text-[#f9e29d] transition-colors rounded-l-lg shrink-0"
        >
          {isMuted ? (
            <FaVolumeXmark size={12} className="text-[#b8a690]" />
          ) : (
            <FaVolumeHigh size={12} className="text-[#dfa84a]" />
          )}

          {!isMuted && isPlaying && (
            <span className="flex items-end gap-0.5 h-2.5" aria-hidden="true">
              <span className="w-0.5 bg-[#dfa84a] rounded-full animate-[pulse_1.2s_ease-in-out_infinite] h-1.5" />
              <span className="w-0.5 bg-[#f9e29d] rounded-full animate-[pulse_0.9s_ease-in-out_infinite_0.2s] h-2.5" />
              <span className="w-0.5 bg-[#dfa84a] rounded-full animate-[pulse_1.4s_ease-in-out_infinite_0.4s] h-1" />
            </span>
          )}
        </button>

        <span className="h-3.5 w-px bg-[#dfa84a]/25" aria-hidden="true" />

        {/* Track Selector Trigger */}
        <button
          type="button"
          onClick={() => {
            if (!isMenuOpen && menuRef.current && typeof window !== 'undefined') {
              const rect = menuRef.current.getBoundingClientRect();
              const menuWidth = 208; // w-52
              setAlignRight(rect.left + menuWidth > window.innerWidth - 12);
            }
            setIsMenuOpen((prev) => !prev);
          }}
          aria-label="Change reading music"
          title="Change reading music"
          className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-1 hover:text-[#f9e29d] transition-colors rounded-r-lg min-w-0 max-w-[88px] sm:max-w-[150px]"
        >
          <FaMusic size={10} className="text-[#dfa84a] shrink-0" />
          <span className="truncate">
            {isMuted ? 'Muted' : needsInteraction ? 'Play Music' : currentTrack?.title}
          </span>
        </button>
      </div>

      {/* Track Picker Popover */}
      {isMenuOpen && (
        <div
          className={`absolute ${
            alignRight ? 'right-0' : 'left-0'
          } top-full mt-2 w-52 max-w-[calc(100vw-2rem)] rounded-xl bg-[#160e0a] border border-[#dfa84a]/40 shadow-[0_14px_35px_rgba(0,0,0,0.85)] py-1.5 z-50 font-serif`}
        >
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#dfa84a]/20">
            <span className="text-[10px] uppercase tracking-widest text-[#dfa84a] font-bold">
              Reading Score
            </span>
            <button
              type="button"
              onClick={shuffleTrack}
              className="inline-flex items-center gap-1 text-[10px] text-[#b8a690] hover:text-[#f9e29d] transition-colors"
              title="Random track"
            >
              <FaShuffle size={10} />
              <span>Shuffle</span>
            </button>
          </div>

          <div className="py-1">
            {MUSIC_TRACKS.map((track, idx) => {
              const isSelected = idx === trackIndex;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => selectTrack(idx)}
                  className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between transition-colors ${
                    isSelected
                      ? 'bg-[#2c1a11] text-[#f9e29d] font-bold'
                      : 'text-[#d4c5a3] hover:bg-[#22150e] hover:text-[#f9e29d]'
                  }`}
                >
                  <span className="truncate">{track.title}</span>
                  {isSelected && <span className="text-[#dfa84a] text-[10px]">♪</span>}
                </button>
              );
            })}
          </div>

          {currentTrack?.artist && (
            <div className="px-3 pt-1.5 pb-1 border-t border-[#dfa84a]/20 text-[10px] text-[#b8a690] flex items-center justify-between gap-2">
              <span>Music by</span>
              {currentTrack.artistUrl ? (
                <a
                  href={currentTrack.artistUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#dfa84a] hover:text-[#f9e29d] underline underline-offset-2 transition-colors"
                >
                  {currentTrack.artist}
                </a>
              ) : (
                <span className="text-[#f9e29d]">{currentTrack.artist}</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
