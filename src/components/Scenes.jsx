import { memo, useState } from 'react';
import { Girl, Boy, HeartGlyph } from './Kids.jsx';

/* ------------------------------------------------------------------ film */

export const DistanceFilm = memo(function DistanceFilm() {
  const [paused, setPaused] = useState(false);

  return (
    <figure className={`film${paused ? ' is-paused' : ''}`}>
      <div className="film__screen" data-anim>
        <svg viewBox="0 0 640 300" className="film__svg" role="img" aria-label="Animated scene: Marine and her boyfriend, far apart, messaging under the same moon.">
          <defs>
            <linearGradient id="filmSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b1030" />
              <stop offset=".55" stopColor="#251240" />
              <stop offset="1" stopColor="#4a1b3c" />
            </linearGradient>
            <linearGradient id="filmGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd9e6" stopOpacity=".9" />
              <stop offset="1" stopColor="#ff9dc0" stopOpacity=".2" />
            </linearGradient>
            <radialGradient id="filmMoonGlow">
              <stop offset="0" stopColor="#ffe9c9" stopOpacity=".55" />
              <stop offset="1" stopColor="#ffe9c9" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="filmPhone" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2c2447" />
              <stop offset="1" stopColor="#141024" />
            </linearGradient>
          </defs>

          <rect width="640" height="300" fill="url(#filmSky)" />

          {/* stars */}
          <g fill="#fff" opacity=".7">
            <circle cx="70" cy="52" r="1.4" />
            <circle cx="150" cy="28" r="1" />
            <circle cx="240" cy="66" r="1.2" />
            <circle cx="330" cy="34" r="1" />
            <circle cx="410" cy="70" r="1.3" />
            <circle cx="560" cy="36" r="1.1" />
            <circle cx="600" cy="104" r="1" />
            <circle cx="470" cy="22" r="1.5" />
          </g>

          <circle cx="520" cy="78" r="70" fill="url(#filmMoonGlow)" />
          <circle cx="520" cy="78" r="30" fill="#fff1d8" className="film__moon" />
          <circle cx="512" cy="72" r="5" fill="#eed7c0" opacity=".6" />
          <circle cx="530" cy="86" r="7" fill="#eed7c0" opacity=".45" />

          {/* ground */}
          <path d="M0 236c90-26 150-6 236 4 104 12 170-22 260-18 62 3 106 14 144 20v58H0Z" fill="#1a0f2c" />
          <path d="M0 268c120-16 210 8 330 6 120-2 218-18 310-6v32H0Z" fill="#120a20" />

          {/* connection arc */}
          <path
            d="M196 168C300 62 400 62 470 156"
            fill="none"
            stroke="url(#arcStroke)"
            strokeWidth="1.6"
            strokeDasharray="2 8"
            strokeLinecap="round"
          />
          <g className="film__travelers">
            <g className="film__traveler film__traveler--a">
              <path d="M0 0s-4.4-3.4-4.4-6.8a2.8 2.8 0 0 1 4.4-2.2 2.8 2.8 0 0 1 4.4 2.2C4.4-3.4 0 0 0 0Z" fill="#ff9dc0" />
            </g>
            <g className="film__traveler film__traveler--b">
              <path d="M0 0s-3.6-2.8-3.6-5.6a2.3 2.3 0 0 1 3.6-1.8 2.3 2.3 0 0 1 3.6 1.8C3.6-2.8 0 0 0 0Z" fill="#ffd9a3" />
            </g>
          </g>

          {/* her phone */}
          <g>
            <rect x="86" y="120" width="112" height="196" rx="20" fill="url(#filmPhone)" stroke="#4a3f6b" strokeWidth="1.6" />
            <rect x="93" y="129" width="98" height="176" rx="14" fill="#120e22" />
            <svg x="93" y="129" width="98" height="176" viewBox="0 0 120 172">
              <g transform="translate(6 14) scale(.92)">
                <Girl pose="phone" mood="soft" />
              </g>
            </svg>
            <rect x="120" y="126" width="44" height="5" rx="2.5" fill="#3a3154" />
            <circle cx="142" cy="190" r="26" fill="url(#filmGlow)" opacity=".18" />
            <g className="film__bubble" transform="translate(126 166)">
              <rect x="0" y="0" width="50" height="26" rx="10" fill="#ffd9e6" />
              <path d="M8 26l-2 7 9-7Z" fill="#ffd9e6" />
              <g fill="#d9548a" className="film__dots">
                <circle cx="16" cy="13" r="2.4" />
                <circle cx="25" cy="13" r="2.4" />
                <circle cx="34" cy="13" r="2.4" />
              </g>
            </g>
          </g>

          {/* his phone */}
          <g>
            <rect x="440" y="132" width="104" height="180" rx="18" fill="url(#filmPhone)" stroke="#4a3f6b" strokeWidth="1.5" />
            <rect x="447" y="140" width="90" height="164" rx="13" fill="#120e22" />
            <svg x="447" y="140" width="90" height="164" viewBox="0 0 120 172">
              <g transform="translate(8 16) scale(.88)">
                <Boy pose="phone" />
              </g>
            </svg>
            <circle cx="492" cy="200" r="24" fill="url(#filmGlow)" opacity=".16" />
            <g className="film__bubble film__bubble--his" transform="translate(452 176)">
              <rect x="0" y="0" width="44" height="24" rx="9" fill="#dfe6ff" />
              <path d="M34 24l3 6-9-6Z" fill="#dfe6ff" />
              <path d="M22 8s-3.4-2.6-3.4-5.2A2.1 2.1 0 0 1 22 1.2a2.1 2.1 0 0 1 3.4 1.6C25.4 5.4 22 8 22 8Z" transform="translate(0 8)" fill="#e2568f" />
            </g>
          </g>

          <text x="120" y="292" textAnchor="middle" fill="rgba(255,214,231,.6)" fontSize="9" fontFamily="system-ui, sans-serif" letterSpacing="2">
            HER 2:14 AM
          </text>
          <text x="500" y="292" textAnchor="middle" fill="rgba(255,214,231,.6)" fontSize="9" fontFamily="system-ui, sans-serif" letterSpacing="2">
            HIS 9:14 PM
          </text>
        </svg>
      </div>

      <figcaption className="film__bar">
        <button
          type="button"
          className="film__play"
          aria-label={paused ? 'Play the little film' : 'Pause the little film'}
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          <span className={`film__icon${paused ? ' is-play' : ''}`} aria-hidden="true" />
        </button>
        <div className="film__track" aria-hidden="true">
          <span className="film__progress" />
        </div>
        <span className="film__time">12s loop</span>
      </figcaption>

      <p className="film__caption">
        Somewhere between her 2 a.m. and his 9 p.m., a heart is always on its way.
      </p>
    </figure>
  );
});

/* ----------------------------------------------------------------- scenes */

function SceneArt({ variant }) {
  switch (variant) {
    case 'waiting':
      return (
        <svg viewBox="0 0 320 250" className="scene-svg" aria-hidden="true">
          <circle cx="262" cy="46" r="30" fill="#ffe9c9" opacity=".16" />
          <circle cx="262" cy="46" r="16" fill="#fff1d8" />
          <path d="M0 210c70-18 110 6 168 8 56 2 100-16 152-10v42H0Z" fill="#1b1130" />
          <g transform="translate(92 52) scale(.9)">
            <Girl pose="phone" mood="soft" />
          </g>
          <g className="anim-bubble" transform="translate(196 74)">
            <rect width="86" height="38" rx="14" fill="#fff3f7" />
            <path d="M14 38l-3 9 12-9Z" fill="#fff3f7" />
            <g fill="#ef79a4" className="anim-dots">
              <circle cx="28" cy="19" r="3.2" />
              <circle cx="43" cy="19" r="3.2" />
              <circle cx="58" cy="19" r="3.2" />
            </g>
          </g>
          <g className="anim-rise" style={{ animationDelay: '-1.2s' }} transform="translate(232 56)">
            <path d="M0 0s-5-3.8-5-7.6a3.1 3.1 0 0 1 5-2.4 3.1 3.1 0 0 1 5 2.4C5-3.8 0 0 0 0Z" fill="#ff9dc0" opacity=".8" />
          </g>
        </svg>
      );

    case 'smile':
      return (
        <svg viewBox="0 0 320 250" className="scene-svg" aria-hidden="true">
          <circle cx="58" cy="50" r="26" fill="#ffe9c9" opacity=".14" />
          <circle cx="58" cy="50" r="13" fill="#fff1d8" opacity=".85" />
          <path d="M0 214c76-20 124 4 176 6 50 2 96-16 144-10v40H0Z" fill="#1b1130" />
          <g transform="translate(104 54) scale(.9)">
            <Boy pose="phone" />
          </g>
          <g className="anim-rise" transform="translate(210 128)">
            <path d="M0 0s-4.6-3.5-4.6-7a2.9 2.9 0 0 1 4.6-2.2A2.9 2.9 0 0 1 4.6-7c0 3.5-4.6 7-4.6 7Z" fill="#ff9dc0" />
          </g>
          <g className="anim-rise" style={{ animationDelay: '-1.8s' }} transform="translate(232 108)">
            <path d="M0 0s-3.6-2.7-3.6-5.4A2.2 2.2 0 0 1 0-4.2 2.2 2.2 0 0 1 3.6-5.4C3.6-2.7 0 0 0 0Z" fill="#ffd9a3" />
          </g>
          <g className="anim-rise" style={{ animationDelay: '-3.1s' }} transform="translate(196 100)">
            <circle r="2.2" fill="#ffe6ee" />
          </g>
        </svg>
      );

    case 'moon':
      return (
        <svg viewBox="0 0 320 250" className="scene-svg" aria-hidden="true">
          <circle cx="160" cy="84" r="62" fill="#ffe9c9" opacity=".12" />
          <circle cx="160" cy="84" r="40" fill="#fff1d8" />
          <circle cx="149" cy="74" r="7" fill="#eed7c0" opacity=".55" />
          <circle cx="172" cy="96" r="9" fill="#eed7c0" opacity=".4" />
          <g fill="#fff" opacity=".8">
            <circle cx="46" cy="46" r="1.5" />
            <circle cx="250" cy="34" r="1.2" />
            <circle cx="286" cy="86" r="1.4" />
            <circle cx="96" cy="28" r="1" />
          </g>
          <path d="M0 206c46-42 96-40 140 6 12 14 22 20 34 26v12H0Z" fill="#241437" />
          <path d="M320 196c-40-42-92-42-136 8-12 14-22 22-36 30v16h172Z" fill="#1b1130" />
          <g transform="translate(74 152) scale(.42)">
            <Girl pose="moon" mood="soft" />
          </g>
          <g transform="translate(196 156) scale(.42)">
            <Boy pose="moon" />
          </g>
          <path d="M126 170C156 132 174 132 200 172" fill="none" stroke="#ffb7d2" strokeWidth="1.2" strokeDasharray="2 7" opacity=".7" />
          <g className="anim-twinkle">
            <circle cx="163" cy="141" r="2.4" fill="#ffd9e6" />
          </g>
        </svg>
      );

    case 'pillow':
      return (
        <svg viewBox="0 0 320 250" className="scene-svg" aria-hidden="true">
          <rect x="228" y="34" width="58" height="66" rx="6" fill="#2a1a45" stroke="#4a3363" strokeWidth="2" />
          <circle cx="257" cy="58" r="12" fill="#fff1d8" opacity=".9" />
          <path d="M257 34v66M228 67h58" stroke="#4a3363" strokeWidth="2" />
          <path d="M0 216c70-22 118 4 172 6 52 2 100-14 148-8v36H0Z" fill="#1b1130" />
          <g transform="translate(96 44) scale(.92)">
            <Girl pose="hug" mood="soft" />
          </g>
          <g className="anim-rise" transform="translate(238 130)">
            <path d="M0 0s-4.4-3.4-4.4-6.6a2.8 2.8 0 0 1 4.4-2.1 2.8 2.8 0 0 1 4.4 2.1C4.4-3.4 0 0 0 0Z" fill="#ff9dc0" opacity=".85" />
          </g>
          <g className="anim-rise" style={{ animationDelay: '-2.4s' }} transform="translate(214 152)">
            <path d="M0 0s-3.4-2.6-3.4-5a2.1 2.1 0 0 1 3.4-1.6A2.1 2.1 0 0 1 3.4-5C3.4-2.6 0 0 0 0Z" fill="#c9b6ff" opacity=".8" />
          </g>
          <g className="anim-rise" style={{ animationDelay: '-4s' }} transform="translate(252 168)">
            <circle r="1.8" fill="#ffd9a3" />
          </g>
        </svg>
      );

    case 'call':
      return (
        <svg viewBox="0 0 320 250" className="scene-svg" aria-hidden="true">
          <rect x="26" y="38" width="122" height="184" rx="20" fill="#2c2447" stroke="#4a3f6b" strokeWidth="1.6" />
          <rect x="34" y="46" width="106" height="168" rx="13" fill="#120e22" />
          <svg x="34" y="46" width="106" height="168" viewBox="0 0 120 172">
            <g transform="translate(4 14) scale(.94)">
              <Girl pose="moon" mood="soft" />
            </g>
          </svg>
          <rect x="84" y="42" width="44" height="5" rx="2.5" fill="#3a3154" />

          <rect x="172" y="38" width="122" height="184" rx="20" fill="#2c2447" stroke="#4a3f6b" strokeWidth="1.6" />
          <rect x="180" y="46" width="106" height="168" rx="13" fill="#120e22" />
          <svg x="180" y="46" width="106" height="168" viewBox="0 0 120 172">
            <g transform="translate(4 14) scale(.94)">
              <Boy pose="wave" />
            </g>
          </svg>

          <g stroke="#ffb7d2" fill="none" strokeWidth="1.6" opacity=".8" className="anim-waves">
            <path d="M144 150a14 14 0 0 1 0-28" strokeLinecap="round" />
            <path d="M150 158a22 22 0 0 1 0-44" strokeLinecap="round" opacity=".55" />
            <path d="M176 150a14 14 0 0 0 0-28" strokeLinecap="round" />
            <path d="M170 158a22 22 0 0 0 0-44" strokeLinecap="round" opacity=".55" />
          </g>
          <g className="anim-beat" transform="translate(160 120)">
            <path d="M0 0s-7-5.4-7-10.6A4.4 4.4 0 0 1 0-14a4.4 4.4 0 0 1 7 3.4C7-5.4 0 0 0 0Z" fill="#ff7fae" />
          </g>
          <text x="160" y="216" textAnchor="middle" fill="rgba(255,214,231,.65)" fontSize="10" fontFamily="system-ui, sans-serif" letterSpacing="2">
            01:47:12
          </text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 320 250" className="scene-svg" aria-hidden="true">
          <g fill="#fff" opacity=".65">
            <circle cx="40" cy="40" r="1.4" />
            <circle cx="110" cy="26" r="1" />
            <circle cx="214" cy="34" r="1.2" />
            <circle cx="280" cy="58" r="1.4" />
          </g>
          <path d="M0 232c60-14 96 4 140 2 52-2 88-14 138-8 20 2 32 6 42 8v16H0Z" fill="#1b1130" />

          <path d="M74 186C104 82 208 78 244 178" fill="none" stroke="#ffb7d2" strokeWidth="1.6" strokeDasharray="2 8" strokeLinecap="round" opacity=".75" />

          <g transform="translate(66 108)">
            <path d="M0 48s-14-9-14-22A14 14 0 0 1 14 26C14 39 0 48 0 48Z" fill="#2b2440" />
            <circle cx="0" cy="4" r="18" fill="#ff9dc0" />
            <circle cx="0" cy="4" r="7" fill="#fff3f7" />
          </g>
          <g transform="translate(252 100)">
            <path d="M0 48s-14-9-14-22A14 14 0 0 1 14 26C14 39 0 48 0 48Z" fill="#2b2440" />
            <circle cx="0" cy="4" r="18" fill="#ffd9a3" />
            <circle cx="0" cy="4" r="7" fill="#fff3f7" />
          </g>

          <g className="anim-travel">
            <path d="M0 0s-4.4-3.4-4.4-6.6a2.8 2.8 0 0 1 4.4-2.1 2.8 2.8 0 0 1 4.4 2.1C4.4-3.4 0 0 0 0Z" fill="#ff9dc0" />
          </g>

          <text x="66" y="212" textAnchor="middle" fill="rgba(255,214,231,.6)" fontSize="10" fontFamily="system-ui, sans-serif" letterSpacing="1.5">
            2:14 AM
          </text>
          <text x="252" y="204" textAnchor="middle" fill="rgba(255,214,231,.6)" fontSize="10" fontFamily="system-ui, sans-serif" letterSpacing="1.5">
            9:14 PM
          </text>
          <g className="anim-twinkle">
            <path d="M160 96l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#ffe6ee" opacity=".9" />
          </g>
        </svg>
      );
  }
}

const SCENES = [
  {
    variant: 'waiting',
    title: 'Waiting for a message',
    line: 'Every buzz of my phone still makes my heart jump — just in case it is you.',
  },
  {
    variant: 'smile',
    title: 'The smile you cannot see',
    line: 'You send something silly, and I smile at my screen like a fool in love.',
  },
  {
    variant: 'moon',
    title: 'The same moon',
    line: 'We look up at different skies, and somehow still find each other there.',
  },
  {
    variant: 'pillow',
    title: 'Hugging my pillow',
    line: 'It is not you. But on the quiet nights, it helps a little.',
  },
  {
    variant: 'call',
    title: 'Our little window',
    line: 'Video calls where neither of us ever wants to be the first to hang up.',
  },
  {
    variant: 'distance',
    title: 'One heart, two cities',
    line: 'A thousand miles, and one heartbeat right in the middle.',
  },
];

export const LoveScenes = memo(function LoveScenes() {
  return (
    <div className="scenes" role="list">
      {SCENES.map((s, i) => (
        <article className="scene-card" role="listitem" key={s.variant} data-anim data-reveal style={{ '--reveal-delay': `${i * 70}ms` }}>
          <div className="scene-card__art">
            <SceneArt variant={s.variant} />
          </div>
          <div className="scene-card__text">
            <h3>{s.title}</h3>
            <p>{s.line}</p>
          </div>
        </article>
      ))}
    </div>
  );
});
