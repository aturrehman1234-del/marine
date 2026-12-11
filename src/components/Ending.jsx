import { memo } from 'react';
import { Girl, Boy, Cross } from './Kids.jsx';
import { NightSky, FloatingHearts } from './Sky.jsx';

export default memo(function Ending() {
  return (
    <section className="section ending" id="ending" aria-labelledby="ending-title">
      <NightSky density={0.85} seed={11} shooting />
      <FloatingHearts />

      <div className="wrap ending__wrap">
        <p className="eyebrow" data-reveal>
          until then
        </p>
        <h2 className="section-title" id="ending-title" data-reveal>
          Two phones. <em>One</em> heart.
        </h2>

        <div className="ending__stage" data-anim>
          <svg viewBox="0 0 900 430" className="ending__svg" role="img" aria-label="Marine and her love, each holding a phone, under the same moon.">
            <defs>
              <radialGradient id="endMoonGlow">
                <stop offset="0" stopColor="#ffe9c9" stopOpacity=".5" />
                <stop offset="1" stopColor="#ffe9c9" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="endHeartGlow">
                <stop offset="0" stopColor="#ff8fb8" stopOpacity=".55" />
                <stop offset=".45" stopColor="#ff8fb8" stopOpacity=".18" />
                <stop offset="1" stopColor="#ff8fb8" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="endHillL" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2d1a4a" />
                <stop offset="1" stopColor="#1a1030" />
              </linearGradient>
              <linearGradient id="endHillR" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3a1b42" />
                <stop offset="1" stopColor="#1d1030" />
              </linearGradient>
            </defs>

            <circle cx="450" cy="96" r="128" fill="url(#endMoonGlow)" />
            <circle cx="450" cy="96" r="44" fill="#fff1d8" />
            <circle cx="436" cy="84" r="7" fill="#eed7c0" opacity=".5" />
            <circle cx="462" cy="108" r="9" fill="#eed7c0" opacity=".38" />

            <g fill="#fff" opacity=".7">
              <circle cx="120" cy="70" r="1.6" />
              <circle cx="238" cy="38" r="1.2" />
              <circle cx="330" cy="120" r="1.3" />
              <circle cx="576" cy="44" r="1.4" />
              <circle cx="700" cy="96" r="1.2" />
              <circle cx="804" cy="52" r="1.6" />
              <circle cx="642" cy="140" r="1" />
            </g>

            {/* her grounded hill */}
            <path d="M0 322c86-52 208-46 320-6l18 114H0Z" fill="url(#endHillL)" />
            <path d="M900 316c-92-56-214-44-324 2l-14 112h338Z" fill="url(#endHillR)" />
            <path d="M0 402c170-16 730-16 900 4v24H0Z" fill="#150b26" />

            <ellipse cx="238" cy="344" rx="72" ry="12" fill="#0e081c" opacity=".55" />
            <ellipse cx="662" cy="338" rx="72" ry="12" fill="#0e081c" opacity=".55" />

            <g className="end-kid end-kid--girl">
              <g transform="translate(178 166) scale(1.02)">
                <Girl pose="moon" mood="soft" />
              </g>
            </g>

            <g className="end-kid end-kid--boy">
              <g transform="translate(722 166) scale(-1.02 1.02) translate(-120 0)">
                <Boy pose="moon" />
              </g>
            </g>

            <path
              d="M300 250C374 196 526 196 600 250"
              fill="none"
              stroke="url(#arcStroke)"
              strokeWidth="1.5"
              strokeDasharray="2 9"
              strokeLinecap="round"
              opacity=".8"
            />

            <g transform="translate(450 232)">
              <circle className="end-glow" r="58" fill="url(#endHeartGlow)" />
              <g className="end-heart">
              <path
                d="M0 22s-26-18.6-26-38.6C-26-25.4-19.4-20-11.4-20-6-20-1.8-17.2 0-13.2 1.8-17.2 6-20 11.4-20 19.4-20 26-25.4 26-16.6 26 3.4 0 22 0 22Z"
                transform="translate(0 -6) scale(.8)"
                fill="#ff7fae"
              />
              <path
                d="M0 22s-26-18.6-26-38.6C-26-25.4-19.4-20-11.4-20-6-20-1.8-17.2 0-13.2 1.8-17.2 6-20 11.4-20 19.4-20 26-25.4 26-16.6 26 3.4 0 22 0 22Z"
                transform="translate(0 -6) scale(.8)"
                fill="none"
                stroke="rgba(255,255,255,.55)"
                strokeWidth="1.2"
              />
              </g>
            </g>

            <g className="end-rise">
              <path d="M0 0s-4-3-4-6a2.5 2.5 0 0 1 4-1.9A2.5 2.5 0 0 1 4-6C4-3 0 0 0 0Z" fill="#ffd9e6" transform="translate(364 178)" />
            </g>
            <g className="end-rise" style={{ animationDelay: '-2.2s' }}>
              <path d="M0 0s-3.2-2.4-3.2-4.8a2 2 0 0 1 3.2-1.5A2 2 0 0 1 3.2-4.8C3.2-2.4 0 0 0 0Z" fill="#ffd9a3" transform="translate(548 168)" />
            </g>
            <g className="end-rise" style={{ animationDelay: '-4s' }}>
              <circle r="1.8" fill="#ffe6ee" transform="translate(452 150)" />
            </g>
          </svg>
        </div>

        <div className="ending__copy" data-reveal>
          <blockquote className="ending__quote">
            “Distance is just the space between two places. It cannot measure how much someone means
            to you.”
          </blockquote>
          <p className="ending__until">Until we meet again…</p>
          <p className="ending__sign">
            With Love, <span className="script">MARINE</span> <span aria-hidden="true">❤</span>
          </p>
        </div>
      </div>

      <footer className="footer">
        <span className="footer__cross" aria-hidden="true">
          <Cross />
        </span>
        <p>made with love, across the miles</p>
        <p className="footer__fine">MARINE · always yours</p>
      </footer>
    </section>
  );
});
