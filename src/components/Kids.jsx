/* Cute cartoon characters, drawn as inline SVG groups.
   They are reused at different scales across the whole site, cost ~2KB total,
   and scale crisply on every screen. No bitmaps, no extra requests. */

const HAIR_G = '#3a2138';
const HAIR_B = '#2c2a4a';

function Eye({ cx, cy }) {
  return (
    <g className="eye">
      <ellipse cx={cx} cy={cy} rx="3.5" ry="4.3" fill="#3a2438" />
      <circle cx={cx + 1.2} cy={cy - 1.4} r="1.15" fill="#fff" />
      <circle cx={cx - 1.1} cy={cy + 1.5} r="0.55" fill="#fff" opacity=".6" />
    </g>
  );
}

function Smile({ y = 77, w = 12 }) {
  return <path d={`M${60 - w / 2} ${y}q${w / 2} 5 ${w} 0`} stroke="#a5485f" strokeWidth="2" strokeLinecap="round" fill="none" />;
}

function Blush() {
  return (
    <>
      <ellipse cx="39.5" cy="73" rx="6.4" ry="3.5" fill="#ff9fb5" opacity=".5" />
      <ellipse cx="80.5" cy="73" rx="6.4" ry="3.5" fill="#ff9fb5" opacity=".5" />
    </>
  );
}

function Phone({ x = 48, y = 115, rotate = -6, screen = '#ffe3ee' }) {
  const cx = x + 11;
  return (
    <g transform={`rotate(${rotate} ${cx} 130)`}>
      <rect x={x} y={y} width="22" height="30" rx="4.5" fill="#2b2440" />
      <rect x={x + 2.6} y={y + 3} width="16.8" height="21.5" rx="2" fill={screen} />
      <path
        d={`M${cx} ${y + 15.4}s-3.9-3-3.9-5.9a2.4 2.4 0 0 1 3.9-1.9 2.4 2.4 0 0 1 3.9 1.9c0 2.9-3.9 5.9-3.9 5.9Z`}
        fill="#ff6f9f"
        className="phone-heart"
      />
      <rect x={x + 7} y={y + 26.4} width="8" height="1.5" rx=".75" fill="#6b6480" />
    </g>
  );
}

/* ------------------------------------------------------------------ girl */

export function Girl({ pose = 'phone', className = '', mood = 'smile' }) {
  const arms =
    pose === 'moon' ? (
      <>
        <path d="M41 104q-8 13-3 24" stroke="#e87fa6" strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M79 104q11-9 9-24" stroke="#e87fa6" strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="88" cy="78" r="4.6" fill="#f7cbb6" />
        <circle cx="35" cy="130" r="4.6" fill="#f7cbb6" />
      </>
    ) : pose === 'hug' ? (
      <>
        <path d="M41 106q-10 14 1 24" stroke="#e87fa6" strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M79 106q10 14-1 24" stroke="#e87fa6" strokeWidth="9" strokeLinecap="round" fill="none" />
        <rect x="39" y="112" width="42" height="34" rx="13" fill="#ffe6ee" />
        <rect x="39" y="112" width="42" height="34" rx="13" fill="none" stroke="#ffc2d8" strokeWidth="2" />
        <path d="M47 140q13-9 26 0" stroke="#ffc2d8" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="44" cy="134" r="4.4" fill="#f7cbb6" />
        <circle cx="76" cy="134" r="4.4" fill="#f7cbb6" />
      </>
    ) : (
      <>
        <path d="M41 105q-7 14-2 25" stroke="#e87fa6" strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M79 105q7 14 2 25" stroke="#e87fa6" strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="38" cy="133" r="4.5" fill="#f7cbb6" />
        <circle cx="82" cy="133" r="4.5" fill="#f7cbb6" />
        <Phone />
      </>
    );

  return (
    <g className={`kid kid--girl ${className}`}>
      {/* legs + shoes */}
      <rect x="47" y="139" width="10.5" height="26" rx="5" fill="#f0c6b4" />
      <rect x="62.5" y="139" width="10.5" height="26" rx="5" fill="#f0c6b4" />
      <ellipse cx="53" cy="167" rx="8.2" ry="4.2" fill="#63406c" />
      <ellipse cx="69" cy="167" rx="8.2" ry="4.2" fill="#63406c" />

      {/* back hair */}
      <ellipse cx="60" cy="62" rx="38" ry="43" fill={HAIR_G} />
      <path d="M23 58q-7 42 5 68 10 4 12-4-9-29-4-60z" fill={HAIR_G} />
      <path d="M97 58q7 42-5 68-10 4-12-4 9-29 4-60z" fill={HAIR_G} />

      <rect x="53" y="83" width="14" height="15" rx="6.5" fill="#e8b6a3" />

      {/* sweater */}
      <path
        d="M60 92c-13.5 0-21.5 7.5-23.5 21L32 146c15.5 5.5 40.5 5.5 56 0l-4.5-33C81.5 99.5 73.5 92 60 92Z"
        fill="#ff9dc0"
      />
      <path d="M52 94q8 8 16 0" stroke="#fff0f5" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M60 108s-3.2-2.4-3.2-4.9a2 2 0 0 1 3.2-1.4 2 2 0 0 1 3.2 1.4c0 2.5-3.2 4.9-3.2 4.9Z" fill="#ffd9a3" />

      {arms}

      {/* head */}
      <circle cx="60" cy="62" r="31" fill="#f7cbb6" />
      <circle cx="29" cy="66" r="5.4" fill="#f2c0ab" />
      <circle cx="91" cy="66" r="5.4" fill="#f2c0ab" />

      {/* fringe */}
      <path
        d="M29 59c1.6-20 14-32 31-32s29.4 12 31 32c-5-12.5-13.4-17.6-22.4-17.6-4.2 6.2-12.2 10.2-21.2 9.2-8 0-14 3.2-18.4 8.4Z"
        fill={HAIR_G}
      />
      <path d="M60 27c12.4 3 19.6 12.4 21.6 27-6.4-8.6-13.6-13.4-25-15.4Z" fill={HAIR_G} opacity=".82" />

      {/* face */}
      <path d="M43.5 56.5q4.2-2.2 8.4 0" stroke={HAIR_G} strokeWidth="1.9" strokeLinecap="round" fill="none" />
      <path d="M68.1 56.5q4.2-2.2 8.4 0" stroke={HAIR_G} strokeWidth="1.9" strokeLinecap="round" fill="none" />
      <Eye cx="48" cy="65" />
      <Eye cx="72" cy="65" />
      <Blush />
      <path d="M60 67.5q1.5 2.8 3 0" stroke="#d99a85" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {mood === 'soft' ? (
        <path d="M55 77.5q5 2.6 10 0" stroke="#a5485f" strokeWidth="2" fill="none" strokeLinecap="round" />
      ) : (
        <Smile y={76.5} />
      )}

      {/* little flower clip */}
      <g transform="translate(84 42)">
        <circle r="3.2" fill="#ff8fb6" />
        <circle cx="-4.4" r="2.6" fill="#ffc2d8" />
        <circle cx="4.4" r="2.6" fill="#ffc2d8" />
        <circle cy="-4.4" r="2.6" fill="#ffc2d8" />
        <circle cy="4.4" r="2.6" fill="#ffc2d8" />
        <circle r="1.4" fill="#ffd9a3" />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------- boy */

export function Boy({ pose = 'phone', className = '', mood = 'smile' }) {
  const arms =
    pose === 'wave' ? (
      <>
        <path d="M41 105q-8 13-3 24" stroke="#7b8ee0" strokeWidth="9.5" strokeLinecap="round" fill="none" />
        <path d="M79 105q12-10 12-26" stroke="#7b8ee0" strokeWidth="9.5" strokeLinecap="round" fill="none" />
        <circle cx="35" cy="130" r="4.6" fill="#f0c2ab" />
        <circle cx="91" cy="76" r="5" fill="#f0c2ab" />
        <path d="M91 76l-3-5m3 5l3-5m-3 5l0-6" stroke="#f0c2ab" strokeWidth="3" strokeLinecap="round" />
      </>
    ) : pose === 'moon' ? (
      <>
        <path d="M41 105q-8 13-3 24" stroke="#7b8ee0" strokeWidth="9.5" strokeLinecap="round" fill="none" />
        <path d="M79 105q8 13 3 24" stroke="#7b8ee0" strokeWidth="9.5" strokeLinecap="round" fill="none" />
        <circle cx="35" cy="130" r="4.6" fill="#f0c2ab" />
        <circle cx="85" cy="130" r="4.6" fill="#f0c2ab" />
      </>
    ) : (
      <>
        <path d="M41 105q-8 13-3 24" stroke="#7b8ee0" strokeWidth="9.5" strokeLinecap="round" fill="none" />
        <path d="M79 105q9 9 4 20" stroke="#7b8ee0" strokeWidth="9.5" strokeLinecap="round" fill="none" />
        <circle cx="35" cy="130" r="4.6" fill="#f0c2ab" />
        <circle cx="82" cy="126" r="4.6" fill="#f0c2ab" />
        <Phone x="52" y="112" rotate={5} screen="#dff1ff" />
      </>
    );

  return (
    <g className={`kid kid--boy ${className}`}>
      <rect x="47" y="139" width="11" height="26" rx="5" fill="#3f3d68" />
      <rect x="62" y="139" width="11" height="26" rx="5" fill="#3f3d68" />
      <ellipse cx="52.5" cy="167" rx="8.6" ry="4.3" fill="#28243f" />
      <ellipse cx="69.5" cy="167" rx="8.6" ry="4.3" fill="#28243f" />

      <rect x="53" y="83" width="14" height="15" rx="6.5" fill="#dfae97" />

      <path
        d="M60 92c-14 0-22.5 7.5-24.5 21L31 146c16 5.5 42 5.5 58 0l-4.5-33C82.5 99.5 74 92 60 92Z"
        fill="#8f9cf0"
      />
      <path d="M40 97q20-15 40 0-6 11-20 11T40 97Z" fill="#7b8ee0" />
      <path d="M55 104v9m10-9v9" stroke="#eef1ff" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="55" cy="115" r="1.6" fill="#eef1ff" />
      <circle cx="65" cy="115" r="1.6" fill="#eef1ff" />
      <path d="M66 126s-2.6-2-2.6-4a1.7 1.7 0 0 1 2.6-1.2A1.7 1.7 0 0 1 68.6 122c0 2-2.6 4-2.6 4Z" fill="#ffd0de" />

      {arms}

      <circle cx="60" cy="62" r="31" fill="#f0c2ab" />
      <circle cx="29" cy="66" r="5.4" fill="#eab99f" />
      <circle cx="91" cy="66" r="5.4" fill="#eab99f" />

      {/* short hair */}
      <path
        d="M29 60c0-21 13-33 31-33s31 12 31 33c-4-14-12-19-20-19-10 0-16 4-22 8-9 0-16 4-20 11Z"
        fill={HAIR_B}
      />
      <path d="M44 33q10-9 22-7-11 5-14 13-5-1-8-6Z" fill={HAIR_B} />
      <path d="M60 27c11 2 18 10 21 23-7-9-15-13-27-14Z" fill={HAIR_B} opacity=".9" />

      <path d="M43.5 56q4.2-2 8.4 0" stroke={HAIR_B} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M68.1 56q4.2-2 8.4 0" stroke={HAIR_B} strokeWidth="2" strokeLinecap="round" fill="none" />
      <Eye cx="48" cy="65" />
      <Eye cx="72" cy="65" />
      <ellipse cx="39.5" cy="73.5" rx="5.6" ry="3" fill="#ff9fb5" opacity=".35" />
      <ellipse cx="80.5" cy="73.5" rx="5.6" ry="3" fill="#ff9fb5" opacity=".35" />
      <path d="M60 67.5q1.5 2.8 3 0" stroke="#cf9079" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {mood === 'soft' ? (
        <path d="M55 77.5q5 2.6 10 0" stroke="#9c4557" strokeWidth="2" fill="none" strokeLinecap="round" />
      ) : (
        <Smile y={76.5} w={13} />
      )}
    </g>
  );
}

export function HeartGlyph({ className = '', ...rest }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false" {...rest}>
      <path
        d="M16 28.4S3.6 20.6 3.6 12.4A6.6 6.6 0 0 1 16 8.2a6.6 6.6 0 0 1 12.4 4.2C28.4 20.6 16 28.4 16 28.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Cross({ className = '' }) {
  return (
    <svg viewBox="0 0 24 32" className={className} aria-hidden="true" focusable="false">
      <path d="M10.6 2h2.8v7.4h7v2.8h-7V30h-2.8V12.2h-7v-2.8h7Z" fill="currentColor" />
    </svg>
  );
}
