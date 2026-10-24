import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Sparkles,
  Clock,
  BookOpen,
} from 'lucide-react';

interface FocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionTitle?: string;
  subject?: string;
  defaultDurationMinutes?: number;
  onCompleteSession?: () => void;
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  isOpen,
  onClose,
  sessionTitle = 'Deep Focus Block',
  subject = 'Academic Work',
  defaultDurationMinutes = 25,
  onCompleteSession,
}) => {
  const [totalSeconds, setTotalSeconds] = useState(defaultDurationMinutes * 60);
  const [secondsRemaining, setSecondsRemaining] = useState(defaultDurationMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [mode, setMode] = useState<'pomodoro' | 'deep' | 'custom'>('pomodoro');
  const [ambientSound, setAmbientSound] = useState<'mute' | 'white' | 'rain'>('mute');

  // Web Audio Context & Synthesizer refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (isOpen && !isActive) {
      const initialSecs = defaultDurationMinutes * 60;
      setTotalSeconds(initialSecs);
      setSecondsRemaining(initialSecs);
      setIsActive(false);
      setIsCompleted(false);
    }
  }, [isOpen, defaultDurationMinutes]);

  // Timer Tick
  useEffect(() => {
    let interval: any = null;
    if (isActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1);
      }, 1000);
    } else if (secondsRemaining === 0 && isActive) {
      setIsActive(false);
      setIsCompleted(true);
      playCompletionChime();
      stopAmbientSound();
      if (onCompleteSession) {
        onCompleteSession();
      }
    }
    return () => clearInterval(interval);
  }, [isActive, secondsRemaining]);

  // Web Audio API ambient noise generator
  const startAmbientSound = (type: 'white' | 'rain') => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Stop existing noise if any
      stopAmbientSound();

      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      // Generate pink/brownish filtered noise for soothing ambient sound
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + white * 0.05;
        b1 = 0.95 * b1 + white * 0.1;
        b2 = 0.85 * b2 + white * 0.25;
        output[i] = (b0 + b1 + b2) * 0.1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      // Filter
      const filter = ctx.createBiquadFilter();
      filter.type = type === 'rain' ? 'lowpass' : 'bandpass';
      filter.frequency.value = type === 'rain' ? 800 : 1200;

      const gain = ctx.createGain();
      gain.gain.value = 0.08; // Gentle quiet volume

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start(0);

      noiseNodeRef.current = whiteNoise;
      gainNodeRef.current = gain;
    } catch (e) {
      console.warn('Web Audio synthesis unavailable:', e);
    }
  };

  const stopAmbientSound = () => {
    if (noiseNodeRef.current) {
      try {
        (noiseNodeRef.current as any).stop();
      } catch (e) {}
      noiseNodeRef.current = null;
    }
  };

  const handleToggleAmbient = (type: 'mute' | 'white' | 'rain') => {
    setAmbientSound(type);
    if (type === 'mute') {
      stopAmbientSound();
    } else {
      startAmbientSound(type);
    }
  };

  const playCompletionChime = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3); // A5
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {}
  };

  // Close cleanup
  const handleClose = () => {
    stopAmbientSound();
    setIsActive(false);
    onClose();
  };

  const handleSelectPreset = (minutes: number, presetMode: 'pomodoro' | 'deep' | 'custom') => {
    setMode(presetMode);
    setIsActive(false);
    setIsCompleted(false);
    const secs = minutes * 60;
    setTotalSeconds(secs);
    setSecondsRemaining(secs);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressPercent = Math.min(100, ((totalSeconds - secondsRemaining) / (totalSeconds || 1)) * 100);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden text-center p-8 space-y-6">
        {/* Header Bar */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Focus Mode</span>
          </div>

          <button
            onClick={handleClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Task Focus Context */}
        <div className="space-y-1">
          <span className="text-xs font-mono font-semibold text-indigo-600 uppercase tracking-wider">
            {subject}
          </span>
          <h3 className="text-base font-bold text-slate-900 line-clamp-1">{sessionTitle}</h3>
        </div>

        {/* Presets Segmented Buttons */}
        <div className="flex items-center justify-center gap-1 p-1 bg-slate-100 rounded-lg text-xs max-w-xs mx-auto">
          <button
            onClick={() => handleSelectPreset(25, 'pomodoro')}
            className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'pomodoro' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            25m Pomodoro
          </button>
          <button
            onClick={() => handleSelectPreset(50, 'deep')}
            className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'deep' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            50m Deep Work
          </button>
          <button
            onClick={() => handleSelectPreset(15, 'custom')}
            className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'custom' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            15m Review
          </button>
        </div>

        {/* Big Digital Clock Display */}
        <div className="relative py-4">
          <div className="text-6xl font-extrabold font-mono text-slate-900 tracking-tight tabular-nums">
            {formatTime(secondsRemaining)}
          </div>

          {/* Minimalist Progress Indicator */}
          <div className="w-48 mx-auto mt-4 bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Ambient Sound Selector */}
        <div className="flex items-center justify-center gap-2 text-xs">
          <span className="text-slate-400">Ambient Sound:</span>
          <button
            onClick={() => handleToggleAmbient('mute')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
              ambientSound === 'mute' ? 'bg-slate-200 text-slate-800' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Mute
          </button>
          <button
            onClick={() => handleToggleAmbient('rain')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
              ambientSound === 'rain' ? 'bg-indigo-100 text-indigo-700 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            🌧️ Soft Rain
          </button>
          <button
            onClick={() => handleToggleAmbient('white')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
              ambientSound === 'white' ? 'bg-indigo-100 text-indigo-700 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            ☕ Focus Noise
          </button>
        </div>

        {/* Primary Controls */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => {
              setSecondsRemaining(totalSeconds);
              setIsActive(false);
              setIsCompleted(false);
            }}
            className="p-3 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
            title="Reset timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsActive(!isActive)}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-full shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            {isActive ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>{secondsRemaining === totalSeconds ? 'Start Session' : 'Resume'}</span>
              </>
            )}
          </button>

          {onCompleteSession && (
            <button
              onClick={() => {
                onCompleteSession();
                handleClose();
              }}
              className="p-3 text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-full transition-colors cursor-pointer"
              title="Mark session completed"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Completed State Celebration */}
        {isCompleted && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs space-y-1">
            <p className="font-semibold flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Session Finished! Excellent focus.</span>
            </p>
            <p className="text-[11px] text-emerald-600">
              Study time logged toward your daily academic capacity.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
