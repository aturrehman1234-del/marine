import { memo } from 'react';
import { NightSky, Moon, FloatingHearts, Horizon } from './Sky.jsx';
import { Cross } from './Kids.jsx';

export default memo(function Cover({ leaving, opening, onOpen }) {
  return (
    <section className={`cover is-live${leaving ? ' is-leaving' : ''}`} aria-label="Opening">
      <NightSky shooting density={1.15} seed={5} />
      <div className="cover__halo" aria-hidden="true" />
      <Moon style={{ '--moon': 'clamp(84px, 11vw, 150px)', left: '8%', top: '10%' }} />
      <Moon style={{ '--moon': 'clamp(34px, 4vw, 54px)', right: '12%', top: '22%', opacity: 0.35 }} />
      <FloatingHearts />

      <div className="cover__inner wrap">
        <p className="cover__eyebrow">
          <Cross className="cover__cross" />
          <span>for you, always</span>
        </p>

        <h1 className="cover__name">MARINE</h1>
        <p className="cover__sub">Miles Apart, But Never Apart in My Heart.</p>

        <p className="cover__note">
          “To the person who lives miles away but occupies every corner of my heart…”
        </p>

        <button
          type="button"
          className={`btn cover__cta${opening ? ' is-opening' : ''}`}
          onClick={onOpen}
          aria-busy={opening}
        >
          <span>{opening ? 'opening my heart…' : 'Open My Heart'}</span>
          <span aria-hidden="true">❤</span>
        </button>

        <p className="cover__hint">a letter · a little film · every unsaid word</p>
      </div>

      <Horizon />
    </section>
  );
});
