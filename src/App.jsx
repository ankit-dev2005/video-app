import React, { useRef, useState, useEffect, useCallback } from "react";

/*
  ┌─────────────────────────────────────────┐
  │  AK Player – Premium React Video Player  │
  │  Fonts: Bebas Neue + JetBrains Mono      │
  │  Theme: Dark industrial w/ amber accent  │
  └─────────────────────────────────────────┘
  
  Add to your index.html <head>:
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=JetBrains+Mono:wght@300;400;500&display=swap" rel="stylesheet"/>
*/

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (t) => {
  if (!t || isNaN(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const PlayIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5,3 19,12 5,21" />
  </svg>
);
const PauseIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16" rx="1.5" />
    <rect x="14" y="4" width="4" height="16" rx="1.5" />
  </svg>
);
const ReplayIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <polyline points="1,4 1,10 7,10" />
    <path d="M3.51 15a9 9 0 1 0 .49-4.5" />
  </svg>
);
const SkipBackIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <polygon points="20,3 8,12 20,21" />
    <rect x="4" y="3" width="3.5" height="18" rx="1" />
  </svg>
);
const SkipFwdIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <polygon points="4,3 16,12 4,21" />
    <rect x="16.5" y="3" width="3.5" height="18" rx="1" />
  </svg>
);
const VolumeIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
);
const MuteIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" />
    <line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" />
  </svg>
);
const FullscreenIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15,3 21,3 21,9" /><polyline points="9,21 3,21 3,15" />
    <line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);
const UploadIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="16,16 12,12 8,16" />
    <line x1="12" y1="12" x2="12" y2="21" />
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
  </svg>
);

// ─── Injected Global Styles ───────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=JetBrains+Mono:wght@300;400;500&display=swap');

  .ak-shell *, .ak-shell *::before, .ak-shell *::after { box-sizing: border-box; }

  .ak-shell {
    --amber: #f5a623;
    --amber-dim: rgba(245,166,35,0.15);
    --amber-glow: rgba(245,166,35,0.35);
    --red: #ff4d4d;
    --surface: rgba(255,255,255,0.04);
    --border: rgba(255,255,255,0.07);
    --text: #dcdce8;
    --muted: #5a5a6e;
    font-family: 'JetBrains Mono', monospace;
  }

  /* Scrollbar */
  .ak-shell ::-webkit-scrollbar { width: 4px; }
  .ak-shell ::-webkit-scrollbar-track { background: transparent; }
  .ak-shell ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  /* Progress bar */
  .ak-progress-wrap {
    position: relative; height: 3px;
    background: rgba(255,255,255,0.12);
    border-radius: 3px; margin-bottom: 14px;
    cursor: pointer; transition: height 0.15s;
  }
  .ak-progress-wrap:hover { height: 5px; }
  .ak-progress-fill {
    position: absolute; left: 0; top: 0; bottom: 0;
    background: linear-gradient(90deg, var(--amber), #ff8c00);
    border-radius: 3px; pointer-events: none;
    transition: width 0.08s linear;
  }
  .ak-progress-thumb {
    position: absolute; top: 50%;
    width: 12px; height: 12px; border-radius: 50%;
    background: var(--amber);
    transform: translate(-50%, -50%) scale(0);
    transition: transform 0.2s;
    box-shadow: 0 0 8px var(--amber-glow);
    pointer-events: none;
  }
  .ak-progress-wrap:hover .ak-progress-thumb { transform: translate(-50%, -50%) scale(1); }
  .ak-progress-input {
    position: absolute; inset: -10px 0;
    width: 100%; opacity: 0; cursor: pointer; z-index: 2;
  }
  .ak-hover-time {
    position: absolute; top: -30px;
    background: rgba(0,0,0,0.9); color: var(--amber);
    font-size: 10px; padding: 3px 7px; border-radius: 5px;
    transform: translateX(-50%); pointer-events: none;
    white-space: nowrap; display: none;
    border: 1px solid rgba(245,166,35,0.3);
  }
  .ak-progress-wrap:hover .ak-hover-time { display: block; }

  /* Ctrl buttons */
  .ak-btn {
    display: flex; align-items: center; justify-content: center;
    width: 34px; height: 34px; border-radius: 8px;
    background: rgba(255,255,255,0.06);
    border: 1px solid var(--border);
    color: var(--text); cursor: pointer;
    transition: all 0.15s; backdrop-filter: blur(8px);
    flex-shrink: 0;
  }
  .ak-btn:hover { background: rgba(245,166,35,0.12); border-color: rgba(245,166,35,0.4); color: var(--amber); }
  .ak-btn:active { transform: scale(0.9); }

  /* Main play */
  .ak-play-main {
    display: flex; align-items: center; justify-content: center;
    width: 42px; height: 42px; border-radius: 10px;
    background: var(--amber);
    border: none; color: #0a0a0c; cursor: pointer;
    transition: all 0.2s; flex-shrink: 0;
    box-shadow: 0 4px 20px var(--amber-glow);
  }
  .ak-play-main:hover { transform: scale(1.07); box-shadow: 0 6px 28px rgba(245,166,35,0.55); }
  .ak-play-main:active { transform: scale(0.94); }

  /* Volume slider */
  .ak-vol {
    -webkit-appearance: none; appearance: none;
    width: 72px; height: 3px;
    background: rgba(255,255,255,0.18); border-radius: 2px;
    cursor: pointer; outline: none;
  }
  .ak-vol::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 11px; height: 11px; border-radius: 50%;
    background: var(--amber); cursor: pointer;
    box-shadow: 0 0 6px var(--amber-glow);
  }

  /* Speed menu */
  .ak-speed-menu {
    position: absolute; bottom: 46px; right: 0;
    background: rgba(12,12,16,0.97);
    border: 1px solid var(--border);
    border-radius: 10px; overflow: hidden;
    backdrop-filter: blur(30px);
    min-width: 90px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.7);
    z-index: 20;
  }
  .ak-speed-item {
    padding: 9px 14px;
    font-size: 11px; cursor: pointer;
    transition: background 0.12s; color: var(--muted);
    letter-spacing: 0.5px;
  }
  .ak-speed-item:hover { background: rgba(245,166,35,0.1); color: var(--amber); }
  .ak-speed-item.active { color: var(--amber); }

  /* Upload button */
  .ak-upload-btn {
    display: flex; align-items: center; gap: 7px;
    padding: 8px 16px; border-radius: 8px;
    background: transparent;
    border: 1px solid rgba(245,166,35,0.5);
    color: var(--amber); font-family: 'Bebas Neue', sans-serif;
    font-size: 15px; cursor: pointer; letter-spacing: 1px;
    transition: all 0.2s;
    white-space: nowrap;
  }
  .ak-upload-btn:hover {
    background: var(--amber); color: #0a0a0c;
    box-shadow: 0 4px 20px var(--amber-glow);
  }
  .ak-upload-btn:active { transform: scale(0.96); }

  /* Drag highlight */
  .ak-drag-over { outline: 2px dashed var(--amber) !important; }

  /* Scan lines overlay */
  .ak-scanlines {
    position: absolute; inset: 0; pointer-events: none;
    background: repeating-linear-gradient(
      0deg,
      transparent,
      transparent 2px,
      rgba(0,0,0,0.04) 2px,
      rgba(0,0,0,0.04) 4px
    );
    z-index: 1;
  }

  /* Corner marks */
  .ak-corner {
    position: absolute; width: 16px; height: 16px;
    border-color: var(--amber); border-style: solid; opacity: 0.5;
    pointer-events: none; z-index: 3;
  }
  .ak-corner-tl { top: 8px; left: 8px; border-width: 1.5px 0 0 1.5px; }
  .ak-corner-tr { top: 8px; right: 8px; border-width: 1.5px 1.5px 0 0; }
  .ak-corner-bl { bottom: 8px; left: 8px; border-width: 0 0 1.5px 1.5px; }
  .ak-corner-br { bottom: 8px; right: 8px; border-width: 0 1.5px 1.5px 0; }

  /* Toast */
  .ak-toast {
    position: fixed; bottom: 24px; left: 50%;
    transform: translateX(-50%) translateY(70px);
    opacity: 0; pointer-events: none;
    background: rgba(10,10,14,0.95);
    border: 1px solid rgba(245,166,35,0.3);
    color: var(--amber); padding: 8px 16px; border-radius: 8px;
    font-size: 11px; letter-spacing: 0.5px;
    backdrop-filter: blur(20px);
    transition: transform 0.25s, opacity 0.25s;
    z-index: 999; white-space: nowrap;
    box-shadow: 0 6px 24px rgba(0,0,0,0.6);
  }
  .ak-toast.show {
    transform: translateX(-50%) translateY(0);
    opacity: 1;
  }

  /* Pulse empty */
  @keyframes ak-pulse {
    0%,100% { box-shadow: 0 0 20px rgba(245,166,35,0.1); }
    50% { box-shadow: 0 0 50px rgba(245,166,35,0.3); }
  }
  .ak-empty-icon { animation: ak-pulse 3s ease-in-out infinite; }

  /* Orbs */
  @keyframes ak-drift {
    from { transform: translate(0,0) scale(1); }
    to { transform: translate(25px,18px) scale(1.08); }
  }
  .ak-orb {
    position: fixed; border-radius: 50%;
    filter: blur(130px); pointer-events: none;
    animation: ak-drift 9s ease-in-out infinite alternate;
  }

  /* Waveform bars */
  @keyframes ak-wave {
    0%,100% { transform: scaleY(0.3); }
    50% { transform: scaleY(1); }
  }
`;

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AKPlayer() {
  const videoRef = useRef(null);
  const wrapRef = useRef(null);
  const fileInputRef = useRef(null);
  const hideTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const progressWrapRef = useRef(null);

  const [videoSrc, setVideoSrc] = useState("");
  const [videoName, setVideoName] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [hoverPct, setHoverPct] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [toast, setToast] = useState({ msg: "", visible: false });
  const [ended, setEnded] = useState(false);
  const [buffered, setBuffered] = useState(0);

  // ── CSS injection ────────────────────────────────────────────────────────────
  useEffect(() => {
    const id = "ak-player-styles";
    if (!document.getElementById(id)) {
      const tag = document.createElement("style");
      tag.id = id;
      tag.textContent = GLOBAL_CSS;
      document.head.appendChild(tag);
    }
  }, []);

  // ── Toast ────────────────────────────────────────────────────────────────────
  const showToast = useCallback((msg) => {
    setToast({ msg, visible: true });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(
      () => setToast((t) => ({ ...t, visible: false })),
      1800
    );
  }, []);

  // ── Controls auto-hide ───────────────────────────────────────────────────────
  const revealControls = useCallback(() => {
    if (!videoSrc) return;
    setControlsVisible(true);
    clearTimeout(hideTimerRef.current);
    if (videoRef.current && !videoRef.current.paused) {
      hideTimerRef.current = setTimeout(() => setControlsVisible(false), 3000);
    }
  }, [videoSrc]);

  // ── File handling ────────────────────────────────────────────────────────────
  const loadFile = useCallback(
    (file) => {
      if (!file || !file.type.startsWith("video/")) return;
      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      setVideoName(file.name);
      setProgress(0);
      setCurrentTime(0);
      setEnded(false);
      setControlsVisible(true);
      showToast("▶  " + (file.name.length > 32 ? file.name.slice(0, 30) + "…" : file.name));
    },
    [showToast]
  );

  const handleUpload = (e) => loadFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    loadFile(e.dataTransfer.files[0]);
  };

  // ── Playback ─────────────────────────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v || !videoSrc) return;
    if (ended) {
      v.currentTime = 0;
      setEnded(false);
      v.play();
      return;
    }
    if (v.paused) { v.play(); showToast("▶  PLAY"); }
    else { v.pause(); showToast("⏸  PAUSE"); }
  }, [videoSrc, ended, showToast]);

  const skip = useCallback(
    (secs) => {
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + secs));
      showToast(secs > 0 ? `+${secs}s` : `${secs}s`);
    },
    [showToast]
  );

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    setMuted(next);
    showToast(next ? "🔇  MUTED" : "🔊  UNMUTED");
  }, [muted, showToast]);

  const changeVolume = (val) => {
    const v = videoRef.current;
    if (!v) return;
    const n = parseFloat(val);
    v.volume = n;
    v.muted = n === 0;
    setVolume(n);
    setMuted(n === 0);
  };

  const changeSpeed = (s) => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = s;
    setSpeed(s);
    setSpeedMenuOpen(false);
    showToast(`⚡  ${s}×`);
  };

  const goFullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (el.requestFullscreen) el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  };

  // ── Video event listeners ────────────────────────────────────────────────────
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onPlay = () => { setIsPlaying(true); setEnded(false); revealControls(); };
    const onPause = () => {
      setIsPlaying(false);
      setControlsVisible(true);
      clearTimeout(hideTimerRef.current);
    };
    const onEnded = () => {
      setIsPlaying(false);
      setEnded(true);
      setControlsVisible(true);
      showToast("⏹  ENDED");
    };
    const onMeta = () => setDuration(v.duration);
    const onTime = () => {
      setCurrentTime(v.currentTime);
      setProgress((v.currentTime / v.duration) * 100 || 0);
    };
    const onProgress = () => {
      if (v.buffered.length > 0 && v.duration) {
        setBuffered((v.buffered.end(v.buffered.length - 1) / v.duration) * 100);
      }
    };
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("ended", onEnded);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("progress", onProgress);
    return () => {
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("progress", onProgress);
    };
  }, [revealControls, showToast, videoSrc]);

  // ── Keyboard shortcuts ───────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (!videoSrc) return;
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (["Space", "ArrowLeft", "ArrowRight", "KeyM", "KeyF"].includes(e.code))
        e.preventDefault();
      if (e.code === "Space") togglePlay();
      if (e.code === "ArrowLeft") skip(-10);
      if (e.code === "ArrowRight") skip(10);
      if (e.code === "ArrowUp") changeVolume(Math.min(1, volume + 0.1));
      if (e.code === "ArrowDown") changeVolume(Math.max(0, volume - 0.1));
      if (e.code === "KeyM") toggleMute();
      if (e.code === "KeyF") goFullscreen();
      revealControls();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [videoSrc, togglePlay, skip, toggleMute, revealControls, volume]);

  // ── Progress bar hover time ──────────────────────────────────────────────────
  const onProgressMouseMove = (e) => {
    const rect = progressWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHoverPct((e.clientX - rect.left) / rect.width);
  };

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div
      className="ak-shell"
      style={{
        minHeight: "100vh",
        background: "#08080b",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background orbs */}
      <div
        className="ak-orb"
        style={{ width: 480, height: 480, background: "rgba(245,166,35,0.07)", top: -160, left: -120 }}
      />
      <div
        className="ak-orb"
        style={{
          width: 380, height: 380,
          background: "rgba(255,77,77,0.06)", bottom: -100, right: -80,
          animationDelay: "-4.5s",
        }}
      />

      {/* Player card */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 920,
          borderRadius: 20,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.07)",
          background: "rgba(8,8,11,0.92)",
          backdropFilter: "blur(40px)",
          boxShadow: "0 40px 120px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.03) inset",
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 20px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            background: "rgba(255,255,255,0.015)",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 38,
                height: 38,
                borderRadius: 9,
                background: "linear-gradient(135deg,#f5a623,#ff4d4d)",
                boxShadow: "0 4px 16px rgba(245,166,35,0.4)",
              }}
            >
              <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 18, color: "#0a0a0c", letterSpacing: 1 }}>
                AK
              </span>
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span
                  style={{
                    fontFamily: "'Bebas Neue',sans-serif",
                    fontSize: 22,
                    color: "white",
                    letterSpacing: 2,
                  }}
                >
                  AK PLAYER
                </span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 9,
                    background: "rgba(245,166,35,0.12)",
                    border: "1px solid rgba(245,166,35,0.3)",
                    color: "#f5a623",
                    padding: "2px 7px",
                    borderRadius: 20,
                    letterSpacing: 1.5,
                  }}
                >
                  PRO
                </span>
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 10,
                  color: "#5a5a6e",
                  letterSpacing: 0.5,
                }}
              >
                local video player
              </div>
            </div>
          </div>

          {/* Right side: file name + upload */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            {videoName && (
              <span
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 10,
                  color: "#5a5a6e",
                  maxWidth: 200,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {videoName}
              </span>
            )}
            <label style={{ cursor: "pointer" }}>
              <button
                className="ak-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                type="button"
              >
                <UploadIcon size={13} />
                UPLOAD
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                style={{ display: "none" }}
                onChange={handleUpload}
              />
            </label>
          </div>
        </div>

        {/* ── Video area ── */}
        <div
          ref={wrapRef}
          className={dragOver ? "ak-drag-over" : ""}
          style={{
            position: "relative",
            background: "#000",
            aspectRatio: "16/9",
            cursor: videoSrc ? "pointer" : "default",
            outline: "2px solid transparent",
            transition: "outline 0.2s",
          }}
          onMouseMove={revealControls}
          onMouseLeave={() => {
            if (isPlaying)
              hideTimerRef.current = setTimeout(() => setControlsVisible(false), 800);
          }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => { if (videoSrc) togglePlay(); }}
        >
          <video
            ref={videoRef}
            src={videoSrc}
            style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
            playsInline
          />

          {/* Scanlines */}
          {videoSrc && <div className="ak-scanlines" />}

          {/* Corner brackets */}
          {videoSrc && (
            <>
              <div className="ak-corner ak-corner-tl" />
              <div className="ak-corner ak-corner-tr" />
              <div className="ak-corner ak-corner-bl" />
              <div className="ak-corner ak-corner-br" />
            </>
          )}

          {/* Empty state */}
          {!videoSrc && (
            <div
              style={{
                position: "absolute", inset: 0,
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                gap: 20, padding: 40, textAlign: "center",
              }}
            >
              <div
                className="ak-empty-icon"
                style={{
                  width: 80, height: 80, borderRadius: "50%",
                  background: "rgba(245,166,35,0.08)",
                  border: "1px solid rgba(245,166,35,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <PlayIcon size={30} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "'Bebas Neue',sans-serif",
                    fontSize: 34, letterSpacing: 3, color: "white", marginBottom: 8,
                  }}
                >
                  DROP A VIDEO
                </div>
                <div
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11, color: "#5a5a6e", lineHeight: 1.7,
                  }}
                >
                  drag &amp; drop or click UPLOAD to begin
                </div>
              </div>
              {/* Waveform decoration */}
              <div style={{ display: "flex", alignItems: "center", gap: 3, opacity: 0.3, marginTop: 8 }}>
                {[0.4, 0.7, 1, 0.6, 0.9, 0.5, 0.8, 0.3, 0.7, 1, 0.5, 0.6].map((h, i) => (
                  <div
                    key={i}
                    style={{
                      width: 3, height: 24 * h, borderRadius: 2,
                      background: "#f5a623",
                      animation: `ak-wave ${0.8 + i * 0.1}s ease-in-out ${i * 0.08}s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Gradient overlay */}
          {videoSrc && (
            <div
              style={{
                position: "absolute", inset: 0,
                background: "linear-gradient(to top,rgba(0,0,0,0.88) 0%,transparent 38%,rgba(0,0,0,0.15) 100%)",
                pointerEvents: "none", zIndex: 2,
              }}
            />
          )}

          {/* Centre play / pause indicator */}
          {videoSrc && (!isPlaying || ended) && (
            <div
              style={{
                position: "absolute", inset: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                zIndex: 4, pointerEvents: "none",
              }}
            >
              <div
                style={{
                  width: 64, height: 64, borderRadius: "50%",
                  background: "rgba(0,0,0,0.5)",
                  backdropFilter: "blur(16px)",
                  border: "1px solid rgba(245,166,35,0.3)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#f5a623",
                  boxShadow: "0 0 30px rgba(245,166,35,0.2)",
                }}
              >
                {ended ? <ReplayIcon size={22} /> : <PlayIcon size={22} />}
              </div>
            </div>
          )}

          {/* ── Controls overlay ── */}
          {videoSrc && (
            <div
              style={{
                position: "absolute", bottom: 0, left: 0, right: 0,
                padding: "12px 16px 16px",
                zIndex: 5,
                transition: "opacity 0.3s, transform 0.3s",
                opacity: controlsVisible ? 1 : 0,
                transform: controlsVisible ? "translateY(0)" : "translateY(6px)",
                pointerEvents: controlsVisible ? "all" : "none",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Progress */}
              <div
                ref={progressWrapRef}
                className="ak-progress-wrap"
                onMouseMove={onProgressMouseMove}
                onMouseLeave={() => setHoverPct(null)}
              >
                {/* Buffered */}
                <div
                  style={{
                    position: "absolute", left: 0, top: 0, bottom: 0,
                    width: `${buffered}%`,
                    background: "rgba(255,255,255,0.1)",
                    borderRadius: 3, pointerEvents: "none",
                  }}
                />
                <div className="ak-progress-fill" style={{ width: `${progress}%` }} />
                <div className="ak-progress-thumb" style={{ left: `${progress}%` }} />
                {hoverPct != null && (
                  <div className="ak-hover-time" style={{ left: `${hoverPct * 100}%`, display: "block" }}>
                    {fmt((hoverPct * duration) || 0)}
                  </div>
                )}
                <input
                  type="range"
                  className="ak-progress-input"
                  min="0" max="100" step="0.1"
                  value={progress}
                  onChange={(e) => {
                    const v = videoRef.current;
                    if (!v) return;
                    const t = (e.target.value / 100) * v.duration;
                    v.currentTime = t;
                    setProgress(Number(e.target.value));
                  }}
                />
              </div>

              {/* Bottom bar */}
              <div
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}
              >
                {/* Left controls */}
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button className="ak-btn" onClick={() => skip(-10)} title="-10s">
                    <SkipBackIcon />
                  </button>
                  <button className="ak-play-main" onClick={togglePlay}>
                    {ended ? <ReplayIcon size={18} /> : isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
                  </button>
                  <button className="ak-btn" onClick={() => skip(10)} title="+10s">
                    <SkipFwdIcon />
                  </button>

                  {/* Volume */}
                  <div
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      padding: "5px 10px", borderRadius: 8,
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    <button
                      onClick={toggleMute}
                      style={{
                        background: "none", border: "none",
                        color: muted ? "#5a5a6e" : "#f5a623",
                        cursor: "pointer", display: "flex",
                        transition: "color 0.2s",
                      }}
                    >
                      {muted ? <MuteIcon /> : <VolumeIcon />}
                    </button>
                    <input
                      type="range"
                      className="ak-vol"
                      min="0" max="1" step="0.05"
                      value={muted ? 0 : volume}
                      onChange={(e) => changeVolume(e.target.value)}
                    />
                  </div>

                  {/* Time */}
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11, color: "rgba(255,255,255,0.5)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span style={{ color: "white" }}>{fmt(currentTime)}</span>
                    {" / "}
                    {fmt(duration)}
                  </span>
                </div>

                {/* Right controls */}
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {/* Speed */}
                  <div style={{ position: "relative" }}>
                    <button
                      className="ak-btn"
                      style={{
                        width: "auto",
                        padding: "0 10px",
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 11,
                        color: speed !== 1 ? "#f5a623" : undefined,
                      }}
                      onClick={(e) => { e.stopPropagation(); setSpeedMenuOpen((o) => !o); }}
                    >
                      {speed}×
                    </button>
                    {speedMenuOpen && (
                      <div className="ak-speed-menu">
                        {SPEEDS.map((s) => (
                          <div
                            key={s}
                            className={`ak-speed-item${speed === s ? " active" : ""}`}
                            onClick={() => changeSpeed(s)}
                          >
                            {s}×
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Fullscreen */}
                  <button className="ak-btn" onClick={goFullscreen} title="Fullscreen (F)">
                    <FullscreenIcon />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Keyboard hints ── */}
        <div
          style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            gap: 20, padding: "10px 20px",
            borderTop: "1px solid rgba(255,255,255,0.05)",
            background: "rgba(255,255,255,0.01)",
            flexWrap: "wrap",
          }}
        >
          {[
            ["SPACE", "Play/Pause"],
            ["← →", "Skip 10s"],
            ["↑ ↓", "Volume"],
            ["M", "Mute"],
            ["F", "Fullscreen"],
          ].map(([k, label]) => (
            <div
              key={k}
              style={{ display: "flex", alignItems: "center", gap: 5 }}
            >
              <span
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 4,
                  padding: "1px 6px",
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 9,
                  color: "rgba(255,255,255,0.35)",
                  letterSpacing: 0.5,
                }}
              >
                {k}
              </span>
              <span
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 9,
                  color: "#3a3a4e",
                  letterSpacing: 0.3,
                }}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Toast */}
      <div className={`ak-toast${toast.visible ? " show" : ""}`}>{toast.msg}</div>
    </div>
  );
}