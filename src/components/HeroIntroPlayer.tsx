import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Download,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface HeroIntroPlayerProps {
  imageSrc: string;
  logoSrc: string;
}

interface IntroScene {
  headline: string;
  subline: string;
  caption: string;
}

const INTRO_SCENES: IntroScene[] = [
  {
    headline: 'SPECIAL ENGLISH COACHING CENTRE',
    subline: 'শিক্ষা, প্রগতি ও সাফল্য',
    caption:
      'স্বাগতম স্পেশাল ইংলিশ কোচিং সেন্টারে — শিক্ষা, প্রগতি ও সাফল্যের বিশ্বস্ত ঠিকানা।',
  },
  {
    headline: '১০০% পাশের নিশ্চয়তা',
    subline: 'HSC (ICT ও English) · ৬ষ্ঠ–১০ম শ্রেণি',
    caption:
      'এইচএসসি ১ম ও ২য় বর্ষের ICT ও English এবং ৬ষ্ঠ–১০ম শ্রেণির সকল বিষয়ে শতভাগ পাশের নিশ্চয়তা।',
  },
  {
    headline: 'প্রতি ব্যাচে সর্বোচ্চ ২০ জন',
    subline: 'নতুন ব্যাচ শুরু: ১লা জানুয়ারী',
    caption:
      'প্রতি ব্যাচে মাত্র ২০ জন শিক্ষার্থী; নতুন ব্যাচ শুরু ১লা জানুয়ারী।',
  },
  {
    headline: 'চতুর বাড়িয়া বাজার, শালিখা - মাগুরা',
    subline: 'যোগাযোগ ও ভর্তি: 01571236697',
    caption: 'চতুর বাড়িয়া বাজার, শালিখা, মাগুরা। যোগাযোগ করুন: 01571236697।',
  },
];

const DEFAULT_DURATION_SEC = 18;

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const test = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = words[i];
    } else {
      current = test;
    }
  }
  if (current) {
    lines.push(current);
  }

  lines.forEach((line, idx) => {
    ctx.fillText(line, centerX, startY + idx * lineHeight);
  });
}

function pickSupportedRecorderMime(): string {
  const candidates = [
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9,opus',
    'video/webm',
    'video/mp4',
  ];
  if (typeof MediaRecorder === 'undefined') {
    return '';
  }
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

function buildLocalIntroChimeWav(durationSec: number): ArrayBuffer {
  const sampleRate = 22050;
  const totalSamples = Math.max(1, Math.floor(durationSec * sampleRate));
  const dataSize = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (pos: number, text: string) => {
    for (let i = 0; i < text.length; i++) {
      view.setUint8(pos + i, text.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const chordNotes = [220, 277.18, 329.63, 440, 554.37, 659.25];
  const sceneStepSec = durationSec / 4;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const localInScene = t % sceneStepSec;
    const chimeEnv = Math.exp(-localInScene * 2.1);
    const padEnv =
      Math.min(1, t / 0.6) * Math.min(1, Math.max(0, (durationSec - t) / 0.8));

    const sceneIndex = Math.min(3, Math.floor(t / sceneStepSec));
    const rootFreq = chordNotes[sceneIndex % chordNotes.length];
    const fifthFreq = rootFreq * 1.5;
    const chimeFreq = chordNotes[(sceneIndex + 2) % chordNotes.length];

    const sample =
      (Math.sin(2 * Math.PI * rootFreq * t) * 0.25 +
        Math.sin(2 * Math.PI * fifthFreq * t) * 0.16 +
        Math.sin(2 * Math.PI * chimeFreq * t) * 0.24 * chimeEnv) *
      padEnv;

    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, Math.round(clamped * 22000), true);
  }

  return buffer;
}

function drawIntroFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  photo: HTMLImageElement | null,
  logo: HTMLImageElement | null,
  progress: number
) {
  const clamped = Math.max(0, Math.min(1, progress));
  const sceneIdx = Math.min(3, Math.floor(clamped * 4));
  const sceneLocal = (clamped * 4) % 1;
  const fadeAlpha =
    sceneLocal < 0.14
      ? sceneLocal / 0.14
      : sceneLocal > 0.88
      ? Math.max(0, (1 - sceneLocal) / 0.12)
      : 1;

  // Base fill
  ctx.fillStyle = '#111113';
  ctx.fillRect(0, 0, width, height);

  // Ken Burns Photo Motion
  if (photo && photo.complete && photo.naturalWidth > 0) {
    const scale = 1.04 + clamped * 0.14;
    const panX = Math.sin(clamped * Math.PI * 1.5) * 32;
    const panY = Math.cos(clamped * Math.PI) * 14;

    const imgRatio = photo.naturalWidth / photo.naturalHeight;
    const canvasRatio = width / height;
    let drawW = width * scale;
    let drawH = height * scale;

    if (imgRatio > canvasRatio) {
      drawH = height * scale;
      drawW = drawH * imgRatio;
    } else {
      drawW = width * scale;
      drawH = drawW / imgRatio;
    }

    const x = (width - drawW) / 2 + panX;
    const y = (height - drawH) / 2 + panY;

    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.drawImage(photo, x, y, drawW, drawH);
    ctx.restore();
  }

  // Atmospheric Gradient Scrim
  const scrim = ctx.createLinearGradient(0, 0, 0, height);
  scrim.addColorStop(0, 'rgba(17, 17, 19, 0.72)');
  scrim.addColorStop(0.45, 'rgba(17, 17, 19, 0.48)');
  scrim.addColorStop(1, 'rgba(17, 17, 19, 0.92)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width, height);

  // Subtle Floating Gold Particles
  for (let i = 0; i < 12; i += 1) {
    const px = ((i * 113 + clamped * 160) % (width - 80)) + 40;
    const py =
      height - ((i * 77 + clamped * 420) % (height - 100)) - 40;
    const radius = 1.8 + (i % 3) * 1.1;
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.45 * Math.sin(clamped * Math.PI * 6 + i);
    ctx.fillStyle = i % 3 === 0 ? '#34D399' : '#F59E0B';
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Outer Editorial Hairline Frame
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  // Top Left Branding Strip
  if (logo && logo.complete && logo.naturalWidth > 0) {
    ctx.save();
    ctx.fillStyle = '#043628';
    ctx.fillRect(48, 46, 74, 74);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 46, 74, 74);
    ctx.drawImage(logo, 52, 50, 66, 66);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText('OFFICIAL INTRO REEL', 138, 76);

  ctx.fillStyle = '#F4F4F5';
  ctx.font = 'bold 24px "Hind Siliguri", sans-serif';
  ctx.fillText('চতুর বাড়িয়া বাজার, শালিখা - মাগুরা', 138, 108);

  // Scene Center Callout
  const scene = INTRO_SCENES[sceneIdx];
  ctx.save();
  ctx.globalAlpha = fadeAlpha;
  ctx.textAlign = 'center';

  const liftY = (1 - Math.min(1, sceneLocal / 0.2)) * 18;

  ctx.fillStyle = 'rgba(4, 54, 40, 0.82)';
  ctx.fillRect(140, 250 + liftY, width - 280, 178);
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(140, 250 + liftY, width - 280, 178);

  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 42px "Oswald", "Hind Siliguri", sans-serif';
  ctx.fillText(scene.headline, width / 2, 326 + liftY);

  ctx.fillStyle = '#F4F4F5';
  ctx.font = 'bold 30px "Hind Siliguri", sans-serif';
  ctx.fillText(scene.subline, width / 2, 384 + liftY);
  ctx.restore();

  // Bottom Live Subtitle Bar
  ctx.save();
  ctx.globalAlpha = Math.max(0.25, fadeAlpha);
  ctx.fillStyle = 'rgba(17, 17, 19, 0.86)';
  ctx.fillRect(64, height - 148, width - 128, 86);
  ctx.strokeStyle = 'rgba(244, 244, 245, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, height - 148, width - 128, 86);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F4F4F5';
  ctx.font = '600 24px "Hind Siliguri", sans-serif';
  wrapCanvasText(ctx, scene.caption, width / 2, height - 110, width - 180, 32);
  ctx.restore();

  // Top Thin Progress Line
  ctx.fillStyle = 'rgba(244, 244, 245, 0.18)';
  ctx.fillRect(24, 24, width - 48, 5);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(24, 24, (width - 48) * clamped, 5);
}

export default function HeroIntroPlayer({
  imageSrc,
  logoSrc,
}: HeroIntroPlayerProps) {
  const [imageError, setImageError] = useState(false);
  const [mode, setMode] = useState<'poster' | 'canvas' | 'saved-video'>('poster');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoadingVoice, setIsLoadingVoice] = useState(false);
  const [isSavingVideo, setIsSavingVideo] = useState(false);
  const [saveProgress, setSaveProgress] = useState(0);
  const [savedVideoUrl, setSavedVideoUrl] = useState<string | null>(null);
  const [savedVideoExt, setSavedVideoExt] = useState<'webm' | 'mp4'>('webm');
  const [wavObjectUrl, setWavObjectUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [durationSec, setDurationSec] = useState(DEFAULT_DURATION_SEC);
  const [elapsedSec, setElapsedSec] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);

  const wavArrayBufferRef = useRef<ArrayBuffer | null>(null);
  const wavObjectUrlRef = useRef<string | null>(null);
  const inflightFetchRef = useRef<Promise<{
    arrayBuffer: ArrayBuffer;
    objectUrl: string;
    duration: number;
  }> | null>(null);

  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const rafRef = useRef<number | null>(null);
  const playStartPerfRef = useRef<number>(0);
  const offsetSecRef = useRef<number>(0);
  const durationRef = useRef<number>(DEFAULT_DURATION_SEC);
  const isPlayingRef = useRef<boolean>(false);
  const activeAudioModeRef = useRef<'html-audio' | 'web-audio' | 'silent'>('silent');

  const drawCurrentCanvasFrame = useCallback((progressRatio: number) => {
    const canvas = canvasRef.current;
    const ctx2d = canvas?.getContext('2d');
    if (canvas && ctx2d) {
      drawIntroFrame(
        ctx2d,
        canvas.width,
        canvas.height,
        photoImgRef.current,
        logoImgRef.current,
        progressRatio
      );
    }
  }, []);

  // Preload image & logo into offscreen HTMLImageElements for Canvas drawing
  useEffect(() => {
    const photo = new Image();
    photo.crossOrigin = 'anonymous';
    photo.src = imageSrc;
    photo.onload = () => {
      photoImgRef.current = photo;
      if (mode === 'canvas' && !isPlayingRef.current) {
        drawCurrentCanvasFrame(
          durationRef.current > 0
            ? offsetSecRef.current / durationRef.current
            : 0
        );
      }
    };

    const logo = new Image();
    logo.crossOrigin = 'anonymous';
    logo.src = logoSrc;
    logo.onload = () => {
      logoImgRef.current = logo;
      if (mode === 'canvas' && !isPlayingRef.current) {
        drawCurrentCanvasFrame(
          durationRef.current > 0
            ? offsetSecRef.current / durationRef.current
            : 0
        );
      }
    };
  }, [drawCurrentCanvasFrame, imageSrc, logoSrc, mode]);

  const stopWebAudioSource = useCallback(() => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore if already stopped
      }
      sourceNodeRef.current = null;
    }
  }, []);

  const stopHtmlAudio = useCallback(() => {
    const el = audioElRef.current;
    if (el && !el.paused) {
      el.pause();
    }
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const fetchVoiceWav = useCallback(async () => {
    if (wavArrayBufferRef.current && wavObjectUrlRef.current) {
      return {
        arrayBuffer: wavArrayBufferRef.current,
        objectUrl: wavObjectUrlRef.current,
        duration: durationRef.current,
      };
    }

    if (inflightFetchRef.current) {
      return inflightFetchRef.current;
    }

    inflightFetchRef.current = (async () => {
      const arrayBuffer = buildLocalIntroChimeWav(DEFAULT_DURATION_SEC);
      const wavBlob = new Blob([arrayBuffer], { type: 'audio/wav' });
      const objectUrl = URL.createObjectURL(wavBlob);
      const finalDuration = DEFAULT_DURATION_SEC;

      wavArrayBufferRef.current = arrayBuffer;
      if (wavObjectUrlRef.current) {
        URL.revokeObjectURL(wavObjectUrlRef.current);
      }
      wavObjectUrlRef.current = objectUrl;
      setWavObjectUrl(objectUrl);

      durationRef.current = finalDuration;
      setDurationSec(finalDuration);

      return {
        arrayBuffer,
        objectUrl,
        duration: finalDuration,
      };
    })();

    try {
      return await inflightFetchRef.current;
    } finally {
      inflightFetchRef.current = null;
    }
  }, []);

  // Preload Bengali voiceover in the background so Play/Save are instant
  useEffect(() => {
    void fetchVoiceWav().catch(() => {
      // Errors will surface explicitly when user triggers Play/Save
    });
  }, [fetchVoiceWav]);

  // Draw initial frame whenever entering canvas mode so it is never blank
  useEffect(() => {
    if (mode === 'canvas' && !isPlayingRef.current) {
      const ratio =
        durationRef.current > 0
          ? offsetSecRef.current / durationRef.current
          : 0;
      drawCurrentCanvasFrame(ratio);
    }
  }, [drawCurrentCanvasFrame, mode]);

  // Sync mute state across both HTMLAudioElement and WebAudio GainNode
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.muted = isMuted;
    }
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(
        isMuted ? 0 : 1,
        audioCtxRef.current.currentTime
      );
    }
  }, [isMuted]);

  useEffect(() => {
    return () => {
      stopRaf();
      stopWebAudioSource();
      stopHtmlAudio();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
      if (wavObjectUrlRef.current) {
        URL.revokeObjectURL(wavObjectUrlRef.current);
      }
      if (savedVideoUrl) {
        URL.revokeObjectURL(savedVideoUrl);
      }
    };
  }, [savedVideoUrl, stopHtmlAudio, stopRaf, stopWebAudioSource]);

  const getOrCreateUnlockedAudioCtx = useCallback(async () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioContext();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx;
  }, []);

  const ensureDecodedAudioBuffer = useCallback(
    async (ctx: AudioContext): Promise<AudioBuffer> => {
      if (audioBufferRef.current) {
        return audioBufferRef.current;
      }
      const { arrayBuffer } = await fetchVoiceWav();
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      audioBufferRef.current = decoded;
      const finalDuration = Math.max(decoded.duration, 2);
      durationRef.current = finalDuration;
      setDurationSec(finalDuration);
      return decoded;
    },
    [fetchVoiceWav]
  );

  const startVisualLoop = useCallback(
    (startOffsetSec: number, audioMode: 'html-audio' | 'web-audio' | 'silent') => {
      stopRaf();
      const total = durationRef.current;
      offsetSecRef.current = startOffsetSec >= total ? 0 : startOffsetSec;
      playStartPerfRef.current =
        performance.now() - offsetSecRef.current * 1000;
      activeAudioModeRef.current = audioMode;

      isPlayingRef.current = true;
      setIsPlaying(true);

      const step = () => {
        if (!isPlayingRef.current) {
          return;
        }

        let currentTime =
          (performance.now() - playStartPerfRef.current) / 1000;

        if (activeAudioModeRef.current === 'html-audio' && audioElRef.current) {
          const el = audioElRef.current;
          if (!el.ended && Number.isFinite(el.currentTime)) {
            currentTime = el.currentTime;
          }
          if (el.ended) {
            currentTime = total;
          }
        }

        const clampedElapsed = Math.min(total, Math.max(0, currentTime));
        offsetSecRef.current = clampedElapsed;
        setElapsedSec(clampedElapsed);

        drawCurrentCanvasFrame(total > 0 ? clampedElapsed / total : 0);

        if (clampedElapsed >= total) {
          isPlayingRef.current = false;
          setIsPlaying(false);
          stopWebAudioSource();
          stopHtmlAudio();
          return;
        }
        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [drawCurrentCanvasFrame, stopHtmlAudio, stopRaf, stopWebAudioSource]
  );

  const handlePlayWithVoice = async (forceSilent = false) => {
    setErrorMsg(null);
    setMode('canvas');
    stopRaf();
    stopWebAudioSource();
    stopHtmlAudio();

    if (forceSilent) {
      durationRef.current = DEFAULT_DURATION_SEC;
      setDurationSec(DEFAULT_DURATION_SEC);
      const startAt =
        offsetSecRef.current >= DEFAULT_DURATION_SEC ? 0 : offsetSecRef.current;
      startVisualLoop(startAt, 'silent');
      return;
    }

    // Unlock Web Audio right inside user gesture before any await
    const ctxPromise = getOrCreateUnlockedAudioCtx();

    // Fast path: WAV is already preloaded -> play synchronously via <audio>
    if (wavObjectUrlRef.current && audioElRef.current) {
      const el = audioElRef.current;
      if (el.src !== wavObjectUrlRef.current) {
        el.src = wavObjectUrlRef.current;
      }
      const total = durationRef.current;
      const startAt = offsetSecRef.current >= total ? 0 : offsetSecRef.current;
      el.currentTime = startAt;
      el.muted = isMuted;

      try {
        await el.play();
        startVisualLoop(startAt, 'html-audio');
        return;
      } catch {
        // Fall through to Web Audio playback below
      }
    }

    setIsLoadingVoice(true);
    try {
      const { objectUrl } = await fetchVoiceWav();
      const total = durationRef.current;
      const startAt = offsetSecRef.current >= total ? 0 : offsetSecRef.current;

      // Try HTMLAudioElement first
      const el = audioElRef.current;
      if (el) {
        if (el.src !== objectUrl) {
          el.src = objectUrl;
        }
        el.currentTime = startAt;
        el.muted = isMuted;
        try {
          await el.play();
          startVisualLoop(startAt, 'html-audio');
          return;
        } catch {
          // Fallback to unlocked Web Audio context below
        }
      }

      // Guaranteed fallback: play via already-unlocked AudioContext
      const ctx = await ctxPromise;
      const decoded = await ensureDecodedAudioBuffer(ctx);
      const source = ctx.createBufferSource();
      source.buffer = decoded;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(isMuted ? 0 : 1, ctx.currentTime);
      source.connect(gain);
      gain.connect(ctx.destination);
      sourceNodeRef.current = source;
      gainNodeRef.current = gain;

      if (startAt < decoded.duration) {
        source.start(0, startAt);
      }
      startVisualLoop(startAt, 'web-audio');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'ভয়েস অডিও লোড করতে সমস্যা হয়েছে।'
      );
      requestAnimationFrame(() => drawCurrentCanvasFrame(0));
    } finally {
      setIsLoadingVoice(false);
    }
  };

  const handleTogglePlayPause = () => {
    if (isPlaying) {
      isPlayingRef.current = false;
      setIsPlaying(false);
      stopRaf();
      stopWebAudioSource();
      stopHtmlAudio();
    } else {
      void handlePlayWithVoice(errorMsg !== null && !wavArrayBufferRef.current);
    }
  };

  const handleReplay = () => {
    offsetSecRef.current = 0;
    setElapsedSec(0);
    setMode('canvas');
    void handlePlayWithVoice(errorMsg !== null && !wavArrayBufferRef.current);
  };

  const handleSaveVideoHere = async () => {
    if (isSavingVideo) {
      return;
    }
    setErrorMsg(null);
    setIsSavingVideo(true);
    setSaveProgress(3);

    // Stop active playback cleanly before recording
    isPlayingRef.current = false;
    setIsPlaying(false);
    stopRaf();
    stopWebAudioSource();
    stopHtmlAudio();

    let keepAliveOsc: OscillatorNode | null = null;
    let monitorGain: GainNode | null = null;
    let recordSource: AudioBufferSourceNode | null = null;

    try {
      // Unlock AudioContext immediately inside click gesture
      const ctx = await getOrCreateUnlockedAudioCtx();
      const decoded = await ensureDecodedAudioBuffer(ctx);
      const total = Math.max(decoded.duration, 2);
      durationRef.current = total;
      setDurationSec(total);

      const mimeType = pickSupportedRecorderMime();
      if (!mimeType) {
        throw new Error('আপনার ব্রাউজার ভিডিও রেকর্ডিং সমর্থন করছে না।');
      }

      // Mount visible canvas inside DOM so captureStream stays at full 30fps
      setMode('canvas');
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );

      const targetCanvas = canvasRef.current;
      if (!targetCanvas) {
        throw new Error('ক্যানভাস প্রস্তুত করা যায়নি।');
      }
      const targetCtx = targetCanvas.getContext('2d');
      if (!targetCtx) {
        throw new Error('ক্যানভাস রেন্ডারিং প্রস্তুত করা যায়নি।');
      }

      drawIntroFrame(
        targetCtx,
        targetCanvas.width,
        targetCanvas.height,
        photoImgRef.current,
        logoImgRef.current,
        0
      );

      // Build Web Audio recording graph with active destination pull + silent keepalive
      const audioDest = ctx.createMediaStreamDestination();
      recordSource = ctx.createBufferSource();
      recordSource.buffer = decoded;

      // Connect voice to recorder stream
      recordSource.connect(audioDest);

      // Also connect to ctx.destination so Chromium actively clocks Web Audio frames
      monitorGain = ctx.createGain();
      monitorGain.gain.setValueAtTime(isMuted ? 0.0001 : 0.85, ctx.currentTime);
      recordSource.connect(monitorGain);
      monitorGain.connect(ctx.destination);

      // Keepalive ultra-quiet signal into audioDest so Opus audio stream stays continuous
      keepAliveOsc = ctx.createOscillator();
      keepAliveOsc.frequency.setValueAtTime(440, ctx.currentTime);
      const keepAliveGain = ctx.createGain();
      keepAliveGain.gain.setValueAtTime(0.00001, ctx.currentTime);
      keepAliveOsc.connect(keepAliveGain);
      keepAliveGain.connect(audioDest);
      keepAliveOsc.start();

      const videoStream = targetCanvas.captureStream(30);
      const audioTracks = audioDest.stream.getAudioTracks();
      if (audioTracks.length === 0) {
        throw new Error('ভিডিওতে অডিও ট্র্যাক যুক্ত করা যায়নি।');
      }

      const combinedStream = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...audioTracks,
      ]);

      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 2_500_000,
        audioBitsPerSecond: 128_000,
      });

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      const recordingDone = new Promise<Blob>((resolve, reject) => {
        recorder.onerror = () => {
          reject(new Error('ভিডিও রেকর্ডিংয়ে ত্রুটি হয়েছে।'));
        };
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: mimeType }));
        };
      });

      let sourceEnded = false;
      recordSource.onended = () => {
        sourceEnded = true;
      };

      recorder.start(250);
      await new Promise((r) => setTimeout(r, 60));

      const audioStartCtxTime = ctx.currentTime;
      recordSource.start(0);

      await new Promise<void>((resolve) => {
        const renderTick = () => {
          const elapsed = Math.max(0, ctx.currentTime - audioStartCtxTime);
          const pct = Math.min(1, elapsed / total);
          setSaveProgress(Math.max(4, Math.min(99, Math.round(pct * 100))));
          setElapsedSec(Math.min(total, elapsed));

          drawIntroFrame(
            targetCtx,
            targetCanvas.width,
            targetCanvas.height,
            photoImgRef.current,
            logoImgRef.current,
            pct
          );

          if ((elapsed >= total && sourceEnded) || elapsed >= total + 0.25) {
            resolve();
            return;
          }
          requestAnimationFrame(renderTick);
        };
        requestAnimationFrame(renderTick);
      });

      // Flush final Opus & VP8 frames before stopping MediaRecorder
      await new Promise((r) => setTimeout(r, 220));
      if (recorder.state === 'recording') {
        try {
          recorder.requestData();
        } catch {
          // Ignore if unsupported
        }
        recorder.stop();
      }

      const videoBlob = await recordingDone;
      if (!videoBlob || videoBlob.size === 0) {
        throw new Error('ভিডিও ফাইল তৈরি হয়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
      }

      const ext: 'webm' | 'mp4' = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const nextUrl = URL.createObjectURL(videoBlob);
      setSavedVideoExt(ext);
      setSavedVideoUrl((prev) => {
        if (prev) {
          URL.revokeObjectURL(prev);
        }
        return nextUrl;
      });
      setSaveProgress(100);
      setMode('saved-video');

      // Download immediately while staying on this exact section
      const downloadLink = document.createElement('a');
      downloadLink.href = nextUrl;
      downloadLink.download = `Special_English_Coaching_Intro.${ext}`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'ভিডিও সেভ করতে সমস্যা হয়েছে।'
      );
    } finally {
      try {
        recordSource?.stop();
        recordSource?.disconnect();
      } catch {
        // Ignore cleanup errors
      }
      try {
        keepAliveOsc?.stop();
        keepAliveOsc?.disconnect();
      } catch {
        // Ignore cleanup errors
      }
      try {
        monitorGain?.disconnect();
      } catch {
        // Ignore cleanup errors
      }
      setIsSavingVideo(false);
      setSaveProgress(0);
    }
  };

  return (
    <div className="relative h-72 overflow-hidden rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] sm:h-96 lg:h-[450px]">
      <audio
        ref={audioElRef}
        src={wavObjectUrl ?? undefined}
        preload="auto"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 2) {
            durationRef.current = d;
            setDurationSec(d);
          }
        }}
        onEnded={() => {
          if (activeAudioModeRef.current === 'html-audio') {
            isPlayingRef.current = false;
            setIsPlaying(false);
            offsetSecRef.current = durationRef.current;
            setElapsedSec(durationRef.current);
            drawCurrentCanvasFrame(1);
          }
        }}
        className="hidden"
      />

      {mode === 'poster' && (
        <>
          {!imageError ? (
            <img
              src={imageSrc}
              alt="Special English Coaching Centre শ্রেণিকক্ষে শিক্ষার্থীদের পাঠদান"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover grayscale-[15%] contrast-[108%]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#18181B] p-8 text-center">
              <BookOpen
                className="mb-3 h-10 w-10 text-[#F59E0B]"
                aria-hidden="true"
              />
              <p className="font-display text-lg font-bold tracking-wide text-[#F4F4F5]">
                SPECIAL ENGLISH COACHING CENTRE
              </p>
              <p className="mt-1 text-sm text-[#F4F4F5]/70">
                শিক্ষা, প্রগতি ও সাফল্য
              </p>
            </div>
          )}

          {/* Scrim + Intro Video & Voice Overlay */}
          <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/90 via-black/35 to-black/55 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#F59E0B]">
                Intro Video &amp; Voice · বাংলা ভয়েসওভার
              </p>
              <span className="font-mono text-xs text-[#F4F4F5]/80 tabular-nums">
                {formatTime(durationSec)}
              </span>
            </div>

            {/* Center Play Button */}
            <div className="flex flex-col items-center text-center">
              <button
                type="button"
                disabled={isLoadingVoice || isSavingVideo}
                onClick={() => handlePlayWithVoice(false)}
                aria-label="পরিচিতি ভিডিও ও ভয়েস চালু করুন"
                className="group flex h-16 w-16 items-center justify-center rounded-full bg-[#F59E0B] text-[#111113] shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-transform duration-150 hover:scale-105 cursor-pointer disabled:opacity-60"
              >
                <Play className="ml-0.5 h-7 w-7 fill-current" aria-hidden="true" />
              </button>
              <p className="mt-3 font-sans text-sm font-bold text-[#F4F4F5] sm:text-base">
                {isLoadingVoice
                  ? 'বাংলা ভয়েস তৈরি হচ্ছে...'
                  : 'এই ছবি দিয়ে তৈরি ইন্ট্রো ভিডিও ও ভয়েস দেখুন'}
              </p>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={isLoadingVoice || isSavingVideo}
                onClick={() => handlePlayWithVoice(false)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] bg-[#F59E0B] px-3.5 py-1.5 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>প্লে করুন</span>
              </button>

              <button
                type="button"
                disabled={isLoadingVoice || isSavingVideo}
                onClick={handleSaveVideoHere}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/25 bg-[#111113]/85 px-3.5 py-1.5 font-mono text-xs font-bold text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isSavingVideo
                    ? `সেভ হচ্ছে... ${saveProgress}%`
                    : 'ভিডিও তৈরি ও সেভ করুন'}
                </span>
              </button>
            </div>
          </div>
        </>
      )}

      {mode === 'canvas' && (
        <div className="relative h-full w-full bg-[#111113]">
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="h-full w-full object-cover"
          />

          {/* Video Transport Controls */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-3.5 sm:p-4">
            {/* Progress Track */}
            <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[#F4F4F5]/20">
              <div
                className="h-full bg-[#F59E0B] transition-all duration-100"
                style={{
                  width: `${
                    durationSec > 0
                      ? Math.min(100, (elapsedSec / durationSec) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isLoadingVoice || isSavingVideo}
                  onClick={handleTogglePlayPause}
                  aria-label={isPlaying ? 'বিরতি' : 'চালু করুন'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#F59E0B] text-[#111113] transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-60"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={isLoadingVoice || isSavingVideo}
                  onClick={handleReplay}
                  aria-label="শুরু থেকে দেখুন"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#F4F4F5]/20 bg-[#18181B] text-[#F4F4F5] hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer disabled:opacity-60"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? 'সাউন্ড চালু করুন' : 'মিউট করুন'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#F4F4F5]/20 bg-[#18181B] text-[#F4F4F5] hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4 text-red-400" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                  )}
                </button>

                <span className="font-mono text-xs text-[#F4F4F5]/80 tabular-nums">
                  {formatTime(elapsedSec)} / {formatTime(durationSec)}
                </span>
              </div>

              <button
                type="button"
                disabled={isLoadingVoice || isSavingVideo}
                onClick={handleSaveVideoHere}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#F59E0B]/60 bg-[#18181B] px-3 py-1.5 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isSavingVideo
                    ? `সেভ হচ্ছে... ${saveProgress}%`
                    : 'এখানে সেভ করুন'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {mode === 'saved-video' && savedVideoUrl && (
        <div className="relative flex h-full w-full flex-col bg-[#111113]">
          <video
            src={savedVideoUrl}
            controls
            autoPlay
            playsInline
            muted={isMuted}
            className="h-full w-full flex-1 bg-black object-cover"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F4F4F5]/12 bg-[#18181B] px-4 py-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-400">
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>ভিডিও ও ভয়েস এখানে সংরক্ষিত হয়েছে</span>
            </span>

            <div className="flex items-center gap-2">
              <a
                href={savedVideoUrl}
                download={`Special_English_Coaching_Intro.${savedVideoExt}`}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] bg-[#F59E0B] px-3 py-1 font-mono text-xs font-bold text-[#111113] hover:opacity-90 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>আবার ডাউনলোড</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  offsetSecRef.current = 0;
                  setElapsedSec(0);
                  void handlePlayWithVoice(false);
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-[2px] border border-[#F4F4F5]/15 px-3 py-1 font-mono text-xs font-bold text-[#F4F4F5] hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>লাইভ রিল</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Export Status Badge */}
      {isSavingVideo && (
        <div className="pointer-events-none absolute top-3 right-3 rounded-[4px] border border-[#F59E0B]/60 bg-[#111113]/90 px-3 py-1.5 font-mono text-xs font-bold text-[#F59E0B] tabular-nums shadow-lg">
          ভিডিও সেভ হচ্ছে... {saveProgress}%
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="absolute inset-x-3 top-3 z-20 flex flex-col gap-2 rounded-[6px] border border-red-500/50 bg-[#111113]/95 p-3 text-xs text-red-300 shadow-xl"
        >
          <div className="flex items-start gap-2">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
              aria-hidden="true"
            />
            <span>{errorMsg}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePlayWithVoice(false)}
              className="rounded-[2px] bg-[#F59E0B] px-3 py-1 font-mono text-[11px] font-bold text-[#111113] cursor-pointer"
            >
              পুনরায় চেষ্টা করুন
            </button>
            <button
              type="button"
              onClick={() => handlePlayWithVoice(true)}
              className="rounded-[2px] border border-[#F4F4F5]/20 px-3 py-1 font-mono text-[11px] font-bold text-[#F4F4F5] cursor-pointer"
            >
              শব্দ ছাড়া ভিডিও দেখুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
