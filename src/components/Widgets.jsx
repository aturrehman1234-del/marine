import { memo, useEffect, useRef } from 'react';
import { PHOTO } from '../lib/photo.js';

export const MusicToggle = memo(function MusicToggle({ on, onToggle, hinted }) {
  return (
    <button
      type="button"
      className={`music${on ? ' is-on' : ''}${hinted && !on ? ' is-hinting' : ''}`}
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? 'Turn off our song' : 'Turn on our song'}
    >
      <span className="music__icon" aria-hidden="true">
        <span className="music__bar" />
        <span className="music__bar" />
        <span className="music__bar" />
      </span>
      <span className="music__label">{on ? 'our song · on' : 'our song'}</span>
    </button>
  );
});

export const PhotoDialog = memo(function PhotoDialog({ open, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="photo-dialog"
      aria-label="The photograph, larger"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="photo-dialog__inner">
        <button type="button" className="photo-dialog__close" onClick={onClose} aria-label="Close photograph">
          <span aria-hidden="true">✕</span>
        </button>
        <div className="photo-dialog__polaroid">
          <span className="photo-dialog__photo" style={{ aspectRatio: `${PHOTO.width} / ${PHOTO.height}`, backgroundImage: `url(${PHOTO.lqip})` }}>
            <picture>
              <source type="image/avif" srcSet={PHOTO.avif} />
              <source type="image/webp" srcSet={PHOTO.webp} />
              <img src={PHOTO.jpg} width={PHOTO.width} height={PHOTO.height} alt={PHOTO.alt} decoding="async" />
            </picture>
          </span>
          <p className="photo-dialog__caption">
            One beautiful memory, forever in my heart <span aria-hidden="true">❤</span>
          </p>
        </div>
        <p className="photo-dialog__hint">tap anywhere to close</p>
      </div>
    </dialog>
  );
});
