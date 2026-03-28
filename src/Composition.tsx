import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {z} from 'zod';

export const myCompSchema = z.object({titleText: z.string()});

// ─── Timing ──────────────────────────────────────────────────────────────────
const FPS = 30;
const TOTAL_FRAMES = 1260; // 42 seconds
const FADE = 15;
const SCENE_DUR = 252; // 5 scenes × 252 frames = 1260

// ─── Scene palette ───────────────────────────────────────────────────────────
const SCENE_COLORS = [
  '#0a0a1a',  // S1: deep navy
  '#0d0a1f',  // S2: indigo dark
  '#0a1a0a',  // S3: forest dark (intern scene)
  '#1a0a0a',  // S4: urgency red-dark
  '#0a0f1a',  // S5: CTA cool
];

// ─── Captions (frame-synced to 42s script) ───────────────────────────────────
interface Cap {frame: number; text: string}
const CAPTIONS: Cap[] = [
  // Scene 1 — Pattern Interrupt Hook (0–252)
  {frame: 12,  text: 'Your mouse is now obsolete.'},
  {frame: 90,  text: 'As of March 2026 —'},
  {frame: 160, text: 'GPT-5.4 is here. 🤯'},
  // Scene 2 — What it does (252–504)
  {frame: 262, text: 'It sees your screen.'},
  {frame: 325, text: 'Controls your apps.'},
  {frame: 390, text: 'Gets your work done.'},
  {frame: 450, text: 'Without you touching a button.'},
  // Scene 3 — Super-Intern analogy (504–756)
  {frame: 514, text: 'Think of it like an intern —'},
  {frame: 584, text: 'You give it a goal.'},
  {frame: 648, text: 'It opens Chrome, finds the data,'},
  {frame: 718, text: 'writes the email — and hits send.'},
  // Scene 4 — Stats & urgency (756–1008)
  {frame: 764, text: "This isn't future tech."},
  {frame: 832, text: "It's live right now."},
  {frame: 898, text: '40% of companies deploy agents this year.'},
  {frame: 968, text: 'Will you give the orders —'},
  // Scene 5 — CTA (1008–1260)
  {frame: 1018, text: '— or be replaced?'},
  {frame: 1100, text: 'Follow for AI explained simply.'},
  {frame: 1185, text: 'No jargon. Just vibes. 🤙'},
];

// ─── Minecraft Parkour (bottom 50%) ──────────────────────────────────────────
// Column descriptors: [height 1-6 blocks, color key]
// 'G'=grass, 'D'=dirt, 'S'=stone, 'L'=lava accent
const BLOCK_SIZE = 54;
const PARKOUR_COLS: {h: number; c: 'G' | 'S' | 'D'}[] = [
  {h:3,c:'G'},{h:3,c:'G'},{h:3,c:'G'},{h:2,c:'G'},{h:2,c:'G'},
  {h:0,c:'G'}, // gap
  {h:4,c:'S'},{h:4,c:'S'},{h:4,c:'S'},
  {h:0,c:'G'}, // gap
  {h:2,c:'G'},{h:2,c:'G'},{h:3,c:'G'},{h:3,c:'G'},{h:3,c:'G'},
  {h:0,c:'G'}, // gap
  {h:5,c:'S'},{h:5,c:'S'},
  {h:0,c:'G'}, // gap
  {h:3,c:'G'},{h:3,c:'G'},{h:3,c:'G'},
  {h:0,c:'G'}, // gap
  {h:2,c:'D'},{h:2,c:'D'},{h:2,c:'D'},{h:3,c:'G'},{h:3,c:'G'},
  {h:0,c:'G'}, // gap
  {h:4,c:'S'},{h:4,c:'S'},{h:4,c:'S'},
  // repeating pattern
  {h:3,c:'G'},{h:3,c:'G'},{h:3,c:'G'},{h:2,c:'G'},
  {h:0,c:'G'},
  {h:4,c:'S'},{h:4,c:'S'},
  {h:0,c:'G'},
  {h:2,c:'G'},{h:2,c:'G'},{h:3,c:'G'},{h:3,c:'G'},
];

const BLOCK_COLORS = {
  G_TOP: '#5d9e1f',
  G_SIDE: '#7ec832',
  D: '#8b5a2b',
  S: '#6b7280',
  S_DARK: '#4b5563',
};

const MinecraftParkour: React.FC<{frame: number}> = ({frame}) => {
  // Scroll speed: 2px per frame → full loop when all blocks scroll off
  const totalWidth = PARKOUR_COLS.length * BLOCK_SIZE;
  const scrollX = (frame * 2) % totalWidth;
  const PARKOUR_HEIGHT = 960; // bottom half of 1920

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: '100%',
        height: PARKOUR_HEIGHT,
        overflow: 'hidden',
        background: 'linear-gradient(to bottom, #1a1a2e 0%, #0d0d1a 60%, #000 100%)',
      }}
    >
      {/* Sky stars */}
      {[...Array(40)].map((_, i) => (
        <div
          key={`star-${i}`}
          style={{
            position: 'absolute',
            width: i % 5 === 0 ? 3 : 2,
            height: i % 5 === 0 ? 3 : 2,
            borderRadius: '50%',
            background: '#fff',
            opacity: 0.3 + (i % 4) * 0.15,
            top: (i * 47) % 420,
            left: (i * 97) % 1080,
          }}
        />
      ))}

      {/* Scrolling block columns — rendered twice for seamless loop */}
      {[-1, 0, 1].map((page) =>
        PARKOUR_COLS.map((col, ci) => {
          if (col.h === 0) return null; // gap
          const x = ci * BLOCK_SIZE + page * totalWidth - scrollX;
          if (x < -BLOCK_SIZE * 2 || x > 1100) return null;
          const baseY = PARKOUR_HEIGHT - col.h * BLOCK_SIZE;

          return (
            <div key={`col-${page}-${ci}`} style={{position: 'absolute', left: x, top: 0}}>
              {[...Array(col.h)].map((_, bi) => {
                const isTop = bi === 0;
                const bg = col.c === 'G'
                  ? isTop ? BLOCK_COLORS.G_TOP : BLOCK_COLORS.D
                  : col.c === 'S' ? BLOCK_COLORS.S : BLOCK_COLORS.D;
                return (
                  <div
                    key={bi}
                    style={{
                      position: 'absolute',
                      width: BLOCK_SIZE - 1,
                      height: BLOCK_SIZE - 1,
                      top: baseY + bi * BLOCK_SIZE,
                      background: bg,
                      border: `1px solid rgba(0,0,0,0.4)`,
                      boxSizing: 'border-box',
                      boxShadow: isTop
                        ? `inset 0 3px 0 ${col.c === 'G' ? BLOCK_COLORS.G_SIDE : 'rgba(255,255,255,0.15)'}`
                        : 'none',
                    }}
                  />
                );
              })}
            </div>
          );
        }),
      )}

      {/* Ground glow line */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 3,
          background: 'linear-gradient(90deg, #5d9e1f44, #7ec83288, #5d9e1f44)',
        }}
      />
    </div>
  );
};

// ─── Wise Owl SVG (top 50%) ───────────────────────────────────────────────────
const WiseOwl: React.FC<{frame: number}> = ({frame}) => {
  // Gentle bob animation
  const bob = Math.sin(frame * 0.05) * 6;
  // Blink every ~90 frames
  const blinkPhase = frame % 90;
  const eyeScaleY = blinkPhase > 85 ? 0.1 : 1;

  return (
    <svg
      width="220"
      height="280"
      viewBox="0 0 220 280"
      style={{
        position: 'absolute',
        right: 48,
        bottom: 40,
        transform: `translateY(${bob}px)`,
        filter: 'drop-shadow(0 0 18px rgba(100,180,255,0.5))',
      }}
    >
      {/* Graduation cap */}
      <polygon points="110,8 30,42 110,58 190,42" fill="#1a1a2e" stroke="#4f8ef7" strokeWidth="1.5"/>
      <rect x="148" y="42" width="4" height="28" fill="#4f8ef7"/>
      <rect x="148" y="68" width="18" height="10" fill="#f59e0b" rx="2"/>
      {/* Body */}
      <ellipse cx="110" cy="170" rx="68" ry="88" fill="#2d2a4a" stroke="#4f8ef7" strokeWidth="1.5"/>
      {/* Chest fluff */}
      <ellipse cx="110" cy="175" rx="40" ry="52" fill="#3d3a5c"/>
      {/* Wings */}
      <path d="M42,135 Q18,165 28,210 Q55,175 70,160Z" fill="#24224a" stroke="#4f8ef7" strokeWidth="1"/>
      <path d="M178,135 Q202,165 192,210 Q165,175 150,160Z" fill="#24224a" stroke="#4f8ef7" strokeWidth="1"/>
      {/* Head */}
      <ellipse cx="110" cy="102" rx="58" ry="55" fill="#2d2a4a" stroke="#4f8ef7" strokeWidth="1.5"/>
      {/* Ear tufts */}
      <polygon points="72,55 60,22 80,48" fill="#2d2a4a" stroke="#4f8ef7" strokeWidth="1"/>
      <polygon points="148,55 160,22 140,48" fill="#2d2a4a" stroke="#4f8ef7" strokeWidth="1"/>
      {/* Eyes */}
      <ellipse cx="85" cy="105" rx="22" ry="22"  fill="#0a0a1e" stroke="#4f8ef7" strokeWidth="2.5"/>
      <ellipse cx="135" cy="105" rx="22" ry="22" fill="#0a0a1e" stroke="#4f8ef7" strokeWidth="2.5"/>
      {/* Pupils (blink) */}
      <ellipse cx="85"  cy="105" rx="12" ry={12 * eyeScaleY} fill="#7ec832"/>
      <ellipse cx="135" cy="105" rx="12" ry={12 * eyeScaleY} fill="#7ec832"/>
      {/* Eye shine */}
      <circle cx="90"  cy="100" r="4" fill="white" opacity="0.85"/>
      <circle cx="140" cy="100" r="4" fill="white" opacity="0.85"/>
      {/* Beak */}
      <polygon points="110,115 98,128 122,128" fill="#f59e0b"/>
      {/* Feet */}
      <path d="M88,252 Q82,270 72,272 M88,252 Q88,270 80,275 M88,252 Q94,272 88,278" stroke="#f59e0b" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M132,252 Q126,270 116,272 M132,252 Q132,270 124,275 M132,252 Q138,272 132,278" stroke="#f59e0b" strokeWidth="3" fill="none" strokeLinecap="round"/>
      {/* Perch branch */}
      <rect x="50" y="250" width="120" height="8" rx="4" fill="#4a3728"/>
      <rect x="28"  y="250" width="168" height="6" rx="3" fill="#5d4a38"/>
    </svg>
  );
};

// ─── OpenAI news overlay (Scene 3 only) ──────────────────────────────────────
const OpenAIOverlay: React.FC<{frame: number; sceneStart: number}> = ({frame, sceneStart}) => {
  const local = frame - sceneStart;
  const opacity = interpolate(local, [20, 45, SCENE_DUR - 30, SCENE_DUR - 10], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (local < 10 || local > SCENE_DUR) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 36,
        left: 40,
        right: 40,
        opacity,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        background: 'rgba(0,0,0,0.78)',
        border: '1.5px solid rgba(255,255,255,0.18)',
        borderRadius: 16,
        padding: '14px 24px',
        backdropFilter: 'blur(10px)',
      }}
    >
      {/* OpenAI "O" logo mark (SVG inline) */}
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
        <circle cx="21" cy="21" r="20" fill="white"/>
        <path
          d="M21 8.5C14.1 8.5 8.5 14.1 8.5 21C8.5 27.9 14.1 33.5 21 33.5C27.9 33.5 33.5 27.9 33.5 21C33.5 14.1 27.9 8.5 21 8.5ZM21 30C15.75 30 11.5 25.75 11.5 20.5C11.5 15.25 15.75 11 21 11C26.25 11 30.5 15.25 30.5 20.5C30.5 25.75 26.25 30 21 30Z"
          fill="black"
        />
      </svg>
      <div>
        <div style={{color: '#4f8ef7', fontSize: 22, fontWeight: 800, fontFamily: "'Montserrat',sans-serif", letterSpacing: -0.5}}>
          🔴 BREAKING — March 2026
        </div>
        <div style={{color: '#fff', fontSize: 30, fontWeight: 900, fontFamily: "'Montserrat',sans-serif", lineHeight: 1.1}}>
          OpenAI GPT-5.4 launched
        </div>
        <div style={{color: '#a3e635', fontSize: 22, fontWeight: 700, fontFamily: "'Montserrat',sans-serif"}}>
          Full computer control • Agent Era begins
        </div>
      </div>
    </div>
  );
};

// ─── Caption bubble ───────────────────────────────────────────────────────────
const CaptionBubble: React.FC<{cap: Cap; frame: number; fps: number}> = ({cap, frame, fps}) => {
  const rel = frame - cap.frame;
  const VISIBLE = 78;
  if (rel < 0 || rel > VISIBLE) return null;

  const scale = spring({fps, frame: rel, config: {damping: 11, stiffness: 230, mass: 0.4}});
  const opacity = interpolate(rel, [0, 7, VISIBLE - 18, VISIBLE], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{transform: `scale(${scale})`, opacity, marginBottom: 10, transformOrigin: 'center'}}>
      <span
        style={{
          display: 'inline-block',
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(10px)',
          borderRadius: 12,
          padding: '10px 28px',
          fontSize: 62,
          fontWeight: 900,
          fontFamily: "'Montserrat','Arial Black',sans-serif",
          color: '#fff',
          textShadow: '0 3px 20px rgba(0,0,0,0.9)',
          letterSpacing: '-0.5px',
          lineHeight: 1.2,
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {cap.text}
      </span>
    </div>
  );
};

// ─── Scene cross-fade bg ──────────────────────────────────────────────────────
const SceneBg: React.FC<{sceneIdx: number; frame: number}> = ({sceneIdx, frame}) => {
  const start = sceneIdx * SCENE_DUR;
  const local = frame - start;
  const opacity = interpolate(local, [0, FADE, SCENE_DUR - FADE, SCENE_DUR], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (local < -FADE || local > SCENE_DUR + FADE) return null;

  return (
    <AbsoluteFill
      style={{
        opacity,
        background: SCENE_COLORS[sceneIdx],
        top: 0,
        height: 960, // top half only
      }}
    />
  );
};

// ─── Main composition ─────────────────────────────────────────────────────────
export const MyComposition: React.FC<z.infer<typeof myCompSchema>> = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const activeCaps = CAPTIONS.filter((c) => frame >= c.frame && frame <= c.frame + 78);
  const currentScene = Math.min(Math.floor(frame / SCENE_DUR), 4);

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com"/>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@900&display=swap"/>

      <AbsoluteFill style={{background: '#000'}}>

        {/* ── Audio ── */}
        <Audio src={staticFile('audio/voiceover.mp3')} startFrom={0} endAt={TOTAL_FRAMES}/>

        {/* ══ TOP HALF — Digital Classroom (0–960px) ═══════════════════════════ */}
        <div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 960, overflow: 'hidden'}}>

          {/* Scene cross-fade backgrounds */}
          {[0,1,2,3,4].map((i) => <SceneBg key={i} sceneIdx={i} frame={frame}/>)}

          {/* Classroom image */}
          <Img
            src={staticFile('classroom_bg.png')}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.45,
            }}
          />

          {/* Vignette */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)',
          }}/>

          {/* Scene 3: OpenAI overlay — does NOT overlap owl (owl is bottom-right of top half) */}
          {currentScene === 2 && (
            <OpenAIOverlay frame={frame} sceneStart={2 * SCENE_DUR}/>
          )}

          {/* Wise owl — bottom-right of top panel, clear of overlay */}
          <WiseOwl frame={frame}/>

          {/* Top-half scene label */}
          <div style={{
            position: 'absolute',
            top: 20,
            left: 32,
            display: currentScene === 2 ? 'none' : 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'rgba(79,142,247,0.15)',
            border: '1px solid rgba(79,142,247,0.4)',
            borderRadius: 8,
            padding: '8px 18px',
          }}>
            <div style={{width: 10, height: 10, borderRadius: '50%', background: '#4f8ef7', boxShadow: '0 0 8px #4f8ef7'}}/>
            <span style={{color: '#a5c8ff', fontSize: 26, fontWeight: 700, fontFamily: "'Montserrat',sans-serif"}}>
              AI Explained Simply
            </span>
          </div>

          {/* Progress bar */}
          <div style={{
            position: 'absolute',
            bottom: 0, left: 0,
            width: `${(frame / TOTAL_FRAMES) * 100}%`,
            height: 5,
            background: 'linear-gradient(90deg, #7c3aed, #06b6d4)',
            borderRadius: '0 3px 3px 0',
          }}/>
        </div>

        {/* ══ BOTTOM HALF — Minecraft Parkour (960–1920px) ═════════════════════ */}
        <div style={{position: 'absolute', top: 960, left: 0, width: 1080, height: 960}}>
          <MinecraftParkour frame={frame}/>
        </div>

        {/* ══ DIVIDER ═══════════════════════════════════════════════════════════ */}
        <div style={{
          position: 'absolute',
          top: 958,
          left: 0,
          width: '100%',
          height: 4,
          background: 'linear-gradient(90deg, #7c3aed, #06b6d4, #7c3aed)',
          opacity: 0.8,
        }}/>

        {/* ══ CAPTIONS — Safe Zone (middle 60%: y 384–1536) ════════════════════ */}
        <AbsoluteFill
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '20%',
            paddingBottom: '20%',
            paddingLeft: '5%',
            paddingRight: '5%',
          }}
        >
          <div style={{textAlign: 'center', width: '100%'}}>
            {activeCaps.map((cap, i) => (
              <CaptionBubble key={`${cap.frame}-${i}`} cap={cap} frame={frame} fps={fps}/>
            ))}
          </div>
        </AbsoluteFill>

      </AbsoluteFill>
    </>
  );
};
