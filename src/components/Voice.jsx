import { useCallback, useEffect, useRef, useState } from 'react';

const LINES = [
  'Hey… it’s me.',
  'I know the distance is hard. I know some nights feel longer than they should.',
  'But I want you to hear this, slowly, in my voice.',
  'You are not a small part of my life. You are the part I look forward to.',
  'I miss you in the morning, when I have news to tell you. I miss you at night, when the day finally goes quiet.',
  'If I could reach through this screen, I would hold your hand and stay a little longer.',
  'We look at the same moon. We count the same stars. We are not as far apart as it feels.',
  'So wait for me. I am already on my way to you.',
  'With all my love… Marine.',
];

const RATES = [
  { value: 0.8, label: 'slow' },
  { value: 0.95, label: 'gentle' },
  { value: 1.1, label: 'normal' },
];

export default function VoiceLetter() {
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState('idle');
  const [current, setCurrent] = useState(-1);
  const [rate, setRate] = useState(0.95);
  const [noVoice, setNoVoice] = useState(false);

  const voiceRef = useRef(null);
  const rateRef = useRef(0.95);
  const genRef = useRef(0);
  const timerRef = useRef(0);
  const watchdogRef = useRef(0);

  /* pick the warmest available female English voice */
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    setSupported(true);
    const synth = window.speechSynthesis;

    const pick = () => {
      const voices = synth.getVoices();
      if (!voices.length) return;
      const prefs = [
        (v) => /^en-IN/i.test(v.lang) && /female|heera|neerja|veena|kajal|swara|aditi/i.test(v.name),
        (v) => /^en-IN/i.test(v.lang),
        (v) => /google uk english female/i.test(v.name),
        (v) => /^en[-_]/i.test(v.lang) && /samantha|aria|jenny|zira|serena|moira|tessa|female/i.test(v.name),
        (v) => /^en-GB/i.test(v.lang),
        (v) => /^en/i.test(v.lang),
      ];
      for (const test of prefs) {
        const found = voices.find(test);
        if (found) {
          voiceRef.current = found;
          return;
        }
      }
      voiceRef.current = voices[0];
    };

    pick();
    synth.addEventListener?.('voiceschanged', pick);

    return () => {
      synth.removeEventListener?.('voiceschanged', pick);
      genRef.current += 1;
      window.clearTimeout(timerRef.current);
      synth.cancel();
    };
  }, []);

  const speakLine = useCallback((index, gen) => {
    const synth = window.speechSynthesis;
    const utter = new SpeechSynthesisUtterance(LINES[index]);
    utter.rate = rateRef.current;
    utter.pitch = 1.02;
    utter.volume = 1;
    if (voiceRef.current) {
      utter.voice = voiceRef.current;
      utter.lang = voiceRef.current.lang;
    } else {
      utter.lang = 'en-IN';
    }

    utter.onend = () => {
      if (gen !== genRef.current) return;
      if (index + 1 < LINES.length) {
        setCurrent(index + 1);
        window.clearTimeout(timerRef.current);
        // a real pause between sentences, so it sounds spoken and not read
        timerRef.current = window.setTimeout(() => {
          if (gen === genRef.current) speakLine(index + 1, gen);
        }, 460);
      } else {
        setStatus('done');
      }
    };

    utter.onstart = () => {
      window.clearTimeout(watchdogRef.current);
      setNoVoice(false);
    };

    utter.onerror = (event) => {
      if (gen !== genRef.current) return;
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      setStatus('idle');
    };

    setCurrent(index);
    synth.speak(utter);

    // Some browsers claim support but have no installed voice. If nothing
    // starts speaking, fall back gracefully instead of pretending to play.
    window.clearTimeout(watchdogRef.current);
    watchdogRef.current = window.setTimeout(() => {
      if (gen !== genRef.current || !synth.speaking) {
        if (gen === genRef.current && !synth.speaking) {
          setNoVoice(true);
          setStatus('idle');
          setCurrent(-1);
        }
      }
    }, 2200);
  }, []);

  const start = useCallback(
    (from = 0) => {
      if (!supported) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const gen = ++genRef.current;
      window.clearTimeout(timerRef.current);
      setStatus('playing');
      speakLine(from, gen);
    },
    [speakLine, supported],
  );

  const pause = useCallback(() => {
    genRef.current += 1;
    window.clearTimeout(timerRef.current);
    window.speechSynthesis.cancel();
    setStatus('paused');
  }, []);

  const changeRate = useCallback(
    (value) => {
      rateRef.current = value;
      setRate(value);
      if (status === 'playing') start(current < 0 ? 0 : current);
    },
    [current, start, status],
  );

  const playing = status === 'playing';
  const progress = current < 0 ? 0 : ((current + 1) / LINES.length) * 100;

  return (
    <div className="voice" data-reveal>
      <div className="voice__player">
        <div className="voice__now">
          <span className="voice__kicker">now playing</span>
          <span className="voice__track-name">a voice note from Marine</span>
        </div>

        <button
          type="button"
          className={`voice__play${playing ? ' is-playing' : ''}`}
          onClick={() => (playing ? pause() : start(status === 'done' || status === 'idle' ? 0 : Math.max(0, current)))}
          disabled={!supported}
          aria-label={playing ? 'Pause the narration' : 'Play the narration'}
        >
          <span className="voice__play-icon" aria-hidden="true" />
          <span className="voice__play-rings" aria-hidden="true" />
        </button>

        <div className="voice__meter" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ '--i': i }} />
          ))}
        </div>

        <div className="voice__progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>

        <div className="voice__controls">
          <button type="button" className="voice__ghost" onClick={() => start(0)} disabled={!supported}>
            ↺ replay
          </button>
          <div className="voice__rates" role="group" aria-label="Narration speed">
            {RATES.map((r) => (
              <button
                key={r.value}
                type="button"
                className={`voice__rate${rate === r.value ? ' is-active' : ''}`}
                onClick={() => changeRate(r.value)}
                aria-pressed={rate === r.value}
                disabled={!supported}
              >
                {r.label}
              </button>
            ))}
          </div>
          <span className="voice__count" aria-live="polite">
            {status === 'idle' && 'ready when you are'}
            {status === 'playing' && `${Math.max(1, current + 1)} / ${LINES.length}`}
            {status === 'paused' && 'paused'}
            {status === 'done' && 'finished ❤'}
          </span>
        </div>
      </div>

      <div className="voice__transcript" aria-label="Narration transcript">
        {LINES.map((line, i) => (
          <p key={i} className={`voice__line${i === current ? ' is-current' : ''}`}>
            {line}
          </p>
        ))}
      </div>

      <p className="voice__note">
        {supported && !noVoice
          ? 'The words light up as they are spoken. Nothing is downloaded — the voice lives on your device.'
          : 'Your device has no voice installed, so here is every word in my own handwriting. Audio is optional, always.'}
      </p>
    </div>
  );
}

export { LINES };
