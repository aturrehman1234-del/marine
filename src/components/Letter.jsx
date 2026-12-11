import { memo } from 'react';
import { Cross, HeartGlyph } from './Kids.jsx';
import { PHOTO } from '../lib/photo.js';

function Sprig({ className = '' }) {
  return (
    <svg className={`sprig ${className}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g stroke="#e59bb4" strokeWidth="1.4" fill="none" strokeLinecap="round">
        <path d="M8 56C20 44 30 32 40 14" />
        <path d="M27 34c-6-2-9-6-9-11 6 1 10 4 11 9" />
        <path d="M33 25c-1-6 1-11 6-14 2 6 1 11-3 14" />
        <path d="M22 42c-6 0-10-2-12-7 6-2 11 0 13 5" />
      </g>
      <g fill="#ffc2d8">
        <circle cx="40" cy="13" r="4.4" />
        <circle cx="45" cy="9" r="2.6" />
        <circle cx="36" cy="9" r="2.6" />
        <circle cx="40" cy="5.6" r="2.4" />
      </g>
      <circle cx="40" cy="12" r="1.7" fill="#ffd9a3" />
      <g fill="#ffd9e6">
        <circle cx="47" cy="26" r="2.6" />
        <circle cx="50" cy="29" r="2" />
      </g>
    </svg>
  );
}

const PARAGRAPHS = [
  ['Hey, my love…', 'first'],
  [
    'I don’t know how to explain everything I feel, but there is something I want you to understand.',
    '',
  ],
  ['Even though I cannot see you every day, you are still a part of my everyday life.', ''],
  [
    'There are so many little moments when I wish you were here. Sometimes I have so many things to tell you, but I don’t know where to begin.',
    '',
  ],
  [
    'I miss our conversations, your presence, your attention, and even the smallest moments we share.',
    '',
  ],
  ['Every day, I wish I could close this distance and spend a little time beside you.', ''],
];

const AFTER = [
  [
    'I may not always express everything perfectly, but please never think that distance makes my love smaller.',
    '',
  ],
  [
    'If I could choose one thing right now, it would be to sit beside you, hold your hand, and tell you everything that I cannot express through a screen.',
    'quote',
  ],
  ['You are special to me in ways words cannot completely explain.', ''],
  [
    'I miss you on ordinary days, difficult days, happy days, and even on days when I have nothing special to say.',
    '',
  ],
  [
    'I don’t want a perfect relationship. I want something genuine, where we understand each other, communicate, respect each other, and keep choosing to care.',
    '',
  ],
  [
    'Until the day we can finally meet, remember that someone far away is thinking about you and wishing you were closer.',
    '',
  ],
];

export function Polaroid({ onZoom }) {
  return (
    <figure className="polaroid">
      <Sprig className="sprig--tl" />
      <Sprig className="sprig--br" />

      <span className="polaroid__glowheart polaroid__glowheart--1" aria-hidden="true">
        <HeartGlyph />
      </span>
      <span className="polaroid__glowheart polaroid__glowheart--2" aria-hidden="true">
        <HeartGlyph />
      </span>

      <button
        type="button"
        className="polaroid__frame"
        onClick={onZoom}
        aria-label="Open the photograph in a larger view"
      >
        <span
          className="polaroid__photo"
          style={{
            backgroundImage: `url(${PHOTO.lqip})`,
            aspectRatio: `${PHOTO.width} / ${PHOTO.height}`,
          }}
        >
          <picture>
            <source type="image/avif" srcSet={PHOTO.avif} />
            <source type="image/webp" srcSet={PHOTO.webp} />
            <img
              src={PHOTO.jpg}
              width={PHOTO.width}
              height={PHOTO.height}
              alt={PHOTO.alt}
              loading="lazy"
              decoding="async"
              draggable="false"
            />
          </picture>
        </span>
      </button>

      <figcaption className="polaroid__caption">“One beautiful memory, forever in my heart ❤”</figcaption>
      <p className="polaroid__sign">
        With Love, Merine <span className="polaroid__cross" aria-hidden="true">✝</span>
      </p>
      <span className="polaroid__zoomhint" aria-hidden="true">tap to hold it closer</span>
    </figure>
  );
}

export const Envelope = memo(function Envelope({ opened, onOpen }) {
  return (
    <div className={`env${opened ? ' is-open' : ''}`}>
      <button
        type="button"
        className="env__body"
        onClick={onOpen}
        aria-expanded={opened}
        aria-label={opened ? 'The letter is open' : 'Open the letter from Marine'}
      >
        <span className="env__back" aria-hidden="true" />
        <span className="env__peek" aria-hidden="true">
          <span className="env__peek-line" />
          <span className="env__peek-line env__peek-line--short" />
        </span>
        <span className="env__front" aria-hidden="true" />
        <span className="env__flap" aria-hidden="true" />
        <span className="env__seal" aria-hidden="true">
          <Cross className="env__cross" />
        </span>
        <span className="env__addr">
          <span className="env__to">to my favourite person</span>
          <span className="env__from">from Marine, with love</span>
        </span>
      </button>
      <p className="env__hint">{opened ? 'opened — read slowly' : 'tap the envelope'}</p>
    </div>
  );
});

export const Letter = memo(function Letter({ opened, onOpen, onZoom }) {
  return (
    <section className="section letter-section" id="letter" aria-labelledby="letter-title">
      <div className="wrap letter-wrap">
        <div className="letter-head" data-reveal>
          <p className="eyebrow">a letter for you</p>
          <h2 className="section-title" id="letter-title">
            Everything I <em>never</em> said out loud
          </h2>
        </div>

        <Envelope opened={opened} onOpen={onOpen} />

        {opened && (
          <article className="letter" aria-label="Love letter from Marine">
            <div className="letter__frame" aria-hidden="true" />
            <header className="letter__top">
              <Cross className="letter__cross" />
              <p className="letter__date">from my side of the sky, always</p>
            </header>

            <div className="letter__body">
              {PARAGRAPHS.map(([text, kind], i) => (
                <p key={i} className={kind === 'first' ? 'letter__lead' : undefined}>
                  {text}
                </p>
              ))}

              <p className="letter__before">
                Sometimes I look at this picture and wish I could go back to that beautiful moment.
                If only I could be beside you again, even for a little while…
              </p>

              <Polaroid onZoom={onZoom} />

              <p className="letter__after">
                This is not just a picture to me. It is a memory I want to keep close to my heart. No
                matter how far apart we are, these little moments mean everything to me.
              </p>

              {AFTER.map(([text, kind], i) => (
                <p key={i} className={kind === 'quote' ? 'letter__pull' : undefined}>
                  {text}
                </p>
              ))}
            </div>

            <footer className="letter__sign">
              <p className="letter__closing">With all my love,</p>
              <p className="letter__name">MARINE</p>
              <p className="letter__heart" aria-hidden="true">
                ❤
              </p>
            </footer>

            <span className="letter__postmark" aria-hidden="true">
              2:14 AM
              <br />
              <span>thinking of you</span>
            </span>
          </article>
        )}
      </div>
    </section>
  );
});
