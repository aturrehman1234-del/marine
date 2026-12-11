import { useCallback, useEffect, useState } from 'react';
import { DistanceFilm, LoveScenes } from './components/Scenes.jsx';
import { Letter } from './components/Letter.jsx';
import { HeartWall, HeartDialog, HEARTS } from './components/HeartWall.jsx';
import VoiceLetter from './components/Voice.jsx';
import Ending from './components/Ending.jsx';
import { MusicToggle, PhotoDialog } from './components/Widgets.jsx';
import { useReveal } from './hooks.js';

function Head({ eyebrow, title, lede, id }) {
  return (
    <header className="sec-head" data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="section-title" id={id}>
        {title}
      </h2>
      {lede && <p className="section-lede">{lede}</p>}
    </header>
  );
}

export default function Site({ musicOn, onMusicToggle, reduced, onReady }) {
  const [letterOpen, setLetterOpen] = useState(false);
  const [heart, setHeart] = useState(null);
  const [photoOpen, setPhotoOpen] = useState(false);

  // Observers attach only once this subtree exists, so nothing below the
  // cover is revealed (or animated) while the cover is still the whole page.
  useReveal();

  // Runs after this subtree has painted. Only then may the cover fade away.
  useEffect(() => {
    onReady?.();
  }, [onReady]);

  const openLetter = useCallback(() => {
    setLetterOpen(true);
    window.setTimeout(
      () =>
        document.querySelector('.letter')?.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        }),
      620,
    );
  }, [reduced]);

  return (
    <>
      <a className="skip-link" href="#letter">
        Skip to the letter
      </a>

      <main id="main" className="page" tabIndex={-1}>
        <section className="section prologue" aria-labelledby="prologue-title">
          <div className="wrap">
            <div className="prologue__head">
              <p className="eyebrow" data-reveal>
                the distance
              </p>
              <h2 className="prologue__title" id="prologue-title" data-reveal>
                <span className="script">and yet,</span>
                <br />
                my heart never left your side.
              </h2>
              <p className="prologue__sub" data-reveal>
                A little film of us, made out of light — no beginning, no end, just two people who
                keep choosing each other across the miles.
              </p>
              <ul className="prologue__facts" data-reveal>
                <li>
                  <strong>two cities</strong>
                  <span>one moon</span>
                </li>
                <li>
                  <strong>two phones</strong>
                  <span>one heart</span>
                </li>
                <li>
                  <strong>every night</strong>
                  <span>the same sky</span>
                </li>
              </ul>
            </div>

            <div className="prologue__film" data-reveal>
              <DistanceFilm />
            </div>
          </div>
        </section>

        <Letter opened={letterOpen} onOpen={openLetter} onZoom={() => setPhotoOpen(true)} />

        <section className="section scenes-section" id="moments" aria-labelledby="moments-title">
          <div className="wrap">
            <Head
              id="moments-title"
              eyebrow="little moments"
              title={
                <>
                  All the ways I <em>miss</em> you
                </>
              }
              lede="The small, ordinary things that only make sense when someone you love is far away."
            />
          </div>
          <div className="wrap">
            <LoveScenes />
          </div>
        </section>

        <section className="section hearts-section" id="hearts" aria-labelledby="hearts-title">
          <div className="wrap">
            <Head
              id="hearts-title"
              eyebrow="tap a heart"
              title={
                <>
                  If my heart could <em>talk</em>
                </>
              }
              lede="Seven little hearts, each holding something I could never fit into a message."
            />
            <HeartWall onOpen={(i) => setHeart(HEARTS[i])} />
          </div>
        </section>

        <section className="section voice-section" id="voice" aria-labelledby="voice-title">
          <div className="wrap">
            <Head
              id="voice-title"
              eyebrow="press play"
              title={
                <>
                  Listen to What My Heart <em>Wants</em> to Say
                </>
              }
              lede="🎧 Close your eyes if you want to. I will take my time."
            />
            <VoiceLetter />
          </div>
        </section>

        <Ending />
      </main>

      <MusicToggle on={musicOn} onToggle={onMusicToggle} hinted={false} />
      <HeartDialog item={heart} onClose={() => setHeart(null)} />
      <PhotoDialog open={photoOpen} onClose={() => setPhotoOpen(false)} />
    </>
  );
}
