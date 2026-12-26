import type { ReactNode } from 'react';

/**
 * The man behind the audits, for the 404 page: he stands inside the 0 of a large 404, turns the crank that
 * moves the belt and stamps every audit page that stops in front of him. The fourth place on the belt is
 * empty, which is the page the visitor asked for.
 *
 * It loops like a GIF but is one inline SVG moved by CSS, so it stays sharp and needs no extra request.
 * With reduced motion it is a still of the moment he finds the empty place.
 */
const INK = '#0b3a8f';
const PAPER = '#f5f6f8';

/** One loop is four beats: in each beat the belt rests (he stamps), then moves on by one place. */
const BEATS = 4;
const BEAT_SECONDS = 2.1;
const MOVE_FROM = 0.52;
const HIT = 0.24;

const PLACE = 300;
const STATION = 500;
const MISSING_BEAT = 3;
/** Where the stamp lands, measured from the middle of a page. */
const MARK_X = 30;

type Point = [number, number];
type Pose = [upper: number, fore: number];

const UPPER = 62;
const FORE = 60;
const LEFT_SHOULDER: Point = [592, 262];
const RIGHT_SHOULDER: Point = [690, 262];
const CRANK: Point = [772, 298];
const CRANK_R = 19;

const n = (v: number) => Number(v.toFixed(2));
const deg = (rad: number) => (rad * 180) / Math.PI;

/**
 * Angles (in degrees) that put the hand on a point; `side` picks which way the elbow bends. Angles stay
 * between -90 and 270, so an arm pointing left never jumps from 180 to -180 and swings the long way round.
 */
function reach([sx, sy]: Point, [hx, hy]: Point, side: 1 | -1): Pose {
  const dx = hx - sx, dy = hy - sy;
  const d = Math.min(Math.hypot(dx, dy), UPPER + FORE - 0.5);
  const upper = Math.atan2(dy, dx) + side * Math.acos((UPPER ** 2 + d ** 2 - FORE ** 2) / (2 * UPPER * d));
  const fore = Math.atan2(hy - (sy + UPPER * Math.sin(upper)), hx - (sx + UPPER * Math.cos(upper)));
  const wrap = (a: number) => (a < -90 ? a + 360 : a);
  return [wrap(deg(upper)), wrap(deg(fore))];
}

const frames = (name: string, steps: [at: number, css: string][]) =>
  `@keyframes ${name}{${steps.map(([at, css]) => `${n(at * 100)}%{${css}}`).join('')}}`;
const turn = (angle: number) => `transform:rotate(${n(angle)}deg)`;

/** Shoulder, elbow and wrist frames. The wrist undoes both turns, so what the hand holds stays upright. */
function armFrames(name: string, poses: [at: number, pose: Pose, ease?: string][]): string {
  const ease = (e?: string) => (e ? `;animation-timing-function:${e}` : '');
  return frames(`${name}-s`, poses.map(([at, [u], e]) => [at, turn(u) + ease(e)]))
    + frames(`${name}-e`, poses.map(([at, [u, f], e]) => [at, turn(f - u) + ease(e)]))
    + frames(`${name}-w`, poses.map(([at, [, f], e]) => [at, turn(-f) + ease(e)]));
}

const HAND_X = STATION + MARK_X;
const UP = reach(LEFT_SHOULDER, [HAND_X + 4, 276], -1);
const HIGH = reach(LEFT_SHOULDER, [HAND_X + 6, 258], -1);
const HOVER = reach(LEFT_SHOULDER, [HAND_X, 306], -1);
const DOWN = reach(LEFT_SHOULDER, [HAND_X, 343], -1);

const inLoop = (beat: number, at: number) => (beat + at) / BEATS;

const stampPoses: [number, Pose, string?][] = [];
for (let b = 0; b < BEATS; b++) {
  stampPoses.push([inLoop(b, 0), UP], [inLoop(b, 0.13), HIGH, 'cubic-bezier(.6,0,.9,.5)']);
  if (b === MISSING_BEAT) stampPoses.push([inLoop(b, 0.26), HOVER], [inLoop(b, 0.56), HOVER], [inLoop(b, 0.74), UP]);
  else stampPoses.push([inLoop(b, HIT), DOWN], [inLoop(b, 0.32), DOWN], [inLoop(b, 0.48), UP]);
}
stampPoses.push([1, UP]);

/** The crank hand follows a circle, so its arm is sampled along the turn. */
const TURN_STEPS = 16;
const crankAt = (angle: number): Point => [CRANK[0] + CRANK_R * Math.cos(angle), CRANK[1] + CRANK_R * Math.sin(angle)];
const crankPoses: [number, Pose][] = [[0, reach(RIGHT_SHOULDER, crankAt(0), 1)]];
const crankTurn: [number, string][] = [[0, turn(0)]];
for (let i = 0; i <= TURN_STEPS; i++) {
  const t = i / TURN_STEPS;
  const eased = (1 - Math.cos(Math.PI * t)) / 2;
  const at = MOVE_FROM + (1 - MOVE_FROM) * t;
  crankPoses.push([at, reach(RIGHT_SHOULDER, crankAt(eased * 2 * Math.PI), 1)]);
  crankTurn.push([at, turn(eased * 360)]);
}

const SINE = ';animation-timing-function:cubic-bezier(.37,0,.63,1)';
const belt: [number, string][] = [];
for (let b = 0; b < BEATS; b++) {
  belt.push([inLoop(b, 0), `transform:translateX(${b * PLACE}px)`], [inLoop(b, MOVE_FROM), `transform:translateX(${b * PLACE}px)${SINE}`]);
}
belt.push([1, `transform:translateX(${BEATS * PLACE}px)`]);

const nod: [number, string][] = [];
const hit: [number, string][] = [];
for (let b = 0; b < BEATS; b++) {
  if (b === MISSING_BEAT) {
    nod.push([inLoop(b, 0), turn(0)], [inLoop(b, 0.26), turn(-5)], [inLoop(b, 0.42), turn(9)], [inLoop(b, 0.7), turn(9)]);
  } else {
    nod.push([inLoop(b, 0), turn(0)], [inLoop(b, HIT), turn(-6)], [inLoop(b, 0.5), turn(0)]);
    hit.push([inLoop(b, HIT - 0.01), 'opacity:0'], [inLoop(b, HIT), 'opacity:1'], [inLoop(b, 0.36), 'opacity:0']);
  }
}
nod.push([1, turn(0)]);

const roll = (name: string, angle: number) => frames(name, [[0, turn(0)], [MOVE_FROM, turn(0) + SINE], [1, turn(angle)]]);
const ask = (at: number) => inLoop(MISSING_BEAT, at);

const LOOP = `${n(BEATS * BEAT_SECONDS)}s`;
const BEAT = `${BEAT_SECONDS}s`;
/** Resting transforms are the still shown with reduced motion: the empty place in front of him. */
const CSS = [
  `.aw-belt{transform:translateX(${MISSING_BEAT * PLACE}px)}`,
  `.aw-sa-s{${turn(HOVER[0])}}.aw-sa-e{${turn(HOVER[1] - HOVER[0])}}.aw-sa-w{${turn(-HOVER[1])}}`,
  `.aw-ca-s{${turn(crankPoses[0][1][0])}}.aw-ca-e{${turn(crankPoses[0][1][1] - crankPoses[0][1][0])}}.aw-ca-w{${turn(-crankPoses[0][1][1])}}`,
  `.aw-head{${turn(9)}}.aw-hit{opacity:0}`,
  '@media (prefers-reduced-motion:no-preference){',
  ['belt', 'sa-s', 'sa-e', 'sa-w', 'head', 'hit', 'ask', 'mark-0', 'mark-1', 'mark-2'].map((c) => `.aw-${c}{animation:aw-${c} ${LOOP} ease-in-out infinite}`).join(''),
  ['ca-s', 'ca-e', 'ca-w', 'crank', 'roller', 'ring'].map((c) => `.aw-${c}{animation:aw-${c} ${BEAT} linear infinite}`).join(''),
  `.aw-minute{animation:aw-spin ${LOOP} linear infinite}.aw-hour{animation:aw-spin ${n(BEATS * BEAT_SECONDS * 12)}s linear infinite}`,
  '}',
  frames('aw-belt', belt),
  armFrames('aw-sa', stampPoses),
  armFrames('aw-ca', crankPoses),
  frames('aw-crank', crankTurn),
  frames('aw-head', nod),
  frames('aw-hit', [[0, 'opacity:0'], ...hit, [1, 'opacity:0']]),
  frames('aw-ask', [[0, 'opacity:0;transform:translateY(12px) scale(.4)'], [ask(0.3), 'opacity:0;transform:translateY(12px) scale(.4)'], [ask(0.4), 'opacity:1;transform:translateY(-3px) scale(1.12)'], [ask(0.46), 'opacity:1;transform:none'], [ask(0.74), 'opacity:1;transform:none'], [ask(0.84), 'opacity:0;transform:translateY(-8px) scale(.9)'], [1, 'opacity:0;transform:translateY(-8px) scale(.9)']]),
  ...[0, 1, 2].map((b) => frames(`aw-mark-${b}`, [[0, 'opacity:0'], [inLoop(b, 0.33), 'opacity:0'], [inLoop(b, 0.33) + 0.0005, 'opacity:1'], [1, 'opacity:1']])),
  roll('aw-roller', 450),
  roll('aw-ring', 30),
  frames('aw-spin', [[1, turn(360)]]),
].join('');

const LABELS = ['SEO', 'Links', 'Speed'];

/** One place on the belt. Places repeat every four, so the loop has no visible seam. */
function Place({ slot }: { slot: number }) {
  // The beat in which this place stops in front of him: 0 to 3 within this loop, below 0 if it already has.
  const beat = -slot;
  const kind = ((beat % BEATS) + BEATS) % BEATS;
  const at = `translate(${STATION + slot * PLACE} 382) skewX(-14)`;
  if (kind === MISSING_BEAT) {
    return (
      <g transform={at}>
        <rect x="-74" y="-27" width="148" height="54" rx="3" fill={PAPER} stroke={INK} strokeWidth="2" strokeDasharray="7 6" />
        <text y="10" textAnchor="middle" fontSize="28" fontWeight="600" letterSpacing="2" fill={INK} opacity=".75">404</text>
      </g>
    );
  }
  return (
    <g transform={at}>
      <rect x="-68" y="-21" width="148" height="54" rx="3" fill={INK} />
      <rect x="-74" y="-27" width="148" height="54" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
      <text x="-62" y="-7" fontSize="17" fontWeight="600" fill={INK}>{LABELS[kind]}</text>
      <path d="M-62 5 H-8 M-62 14 H-16" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity=".4" />
      {beat < BEATS && (
        <g className={beat >= 0 ? `aw-mark-${beat}` : undefined}>
          <ellipse cx={MARK_X} cy="1" rx="24" ry="17" fill={INK} />
          <path d={`M${MARK_X - 10} 1 l7 7 l13 -14`} fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
}

/** A two-part arm drawn along the x axis from the shoulder; `children` is what the hand holds. */
function Arm({ name, shoulder, children }: { name: string; shoulder: Point; children?: ReactNode }) {
  return (
    <g transform={`translate(${shoulder[0]} ${shoulder[1]})`}>
      <g className={`${name}-s`}>
        <g transform={`translate(${UPPER} 0)`}>
          <g className={`${name}-e`}>
            <path d={`M0 0 H${FORE}`} stroke={INK} strokeWidth="21" strokeLinecap="round" />
            <path d={`M0 0 H${FORE}`} stroke={PAPER} strokeWidth="17" strokeLinecap="round" />
            <g transform={`translate(${FORE} 0)`}>
              <g className={`${name}-w`}>
                {children}
                <circle r="12" fill={PAPER} stroke={INK} strokeWidth="2" />
                <path d="M-6 -4 H5 M-7 1 H6 M-5 6 H4" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
              </g>
            </g>
          </g>
        </g>
        <path d={`M0 0 H${UPPER}`} stroke={INK} strokeWidth="31" strokeLinecap="round" />
        <path d={`M0 0 H${UPPER}`} stroke={PAPER} strokeWidth="27" strokeLinecap="round" />
        <path d={`M0 0 H${UPPER}`} stroke="url(#aw-a)" strokeWidth="27" strokeLinecap="round" />
      </g>
    </g>
  );
}

const FOUR = 'M118 0 H185 V196 H222 V250 H185 V320 H122 V250 H0 V200Z M122 84 L52 196 H122Z';
const SLOTS = Array.from({ length: 15 }, (_, i) => i - 9);
const ROLLERS = Array.from({ length: 19 }, (_, i) => -570 + i * 130);
const LEGS = Array.from({ length: 9 }, (_, i) => -505 + i * 260);

export function AuditWorker() {
  return (
    <svg className="aw" viewBox="0 0 1200 500" role="img" aria-label="An engraving of the man behind the audits. He stamps each page that passes on a conveyor belt, until he reaches an empty place marked 404.">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <defs>
        <pattern id="aw-a" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V4" stroke={INK} strokeWidth="1.1" /></pattern>
        <pattern id="aw-b" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3 H6" stroke={INK} strokeWidth=".8" /></pattern>
        <pattern id="aw-c" width="2.8" height="2.8" patternUnits="userSpaceOnUse" patternTransform="rotate(60)"><path d="M0 0 V2.8" stroke={INK} strokeWidth="1" /></pattern>
        <pattern id="aw-tread" width="30" height="80" patternUnits="userSpaceOnUse" patternTransform="skewX(-14)"><path d="M1 0 V80" stroke={INK} strokeWidth="1" opacity=".45" /></pattern>
      </defs>

      {/* 4 and 4 */}
      {[162, 822].map((x) => (
        <g key={x} transform={`translate(${x} 40)`} fillRule="evenodd" strokeLinejoin="round">
          <path d={FOUR} transform="translate(8 8)" fill={INK} />
          <path d={FOUR} fill={PAPER} />
          <path d={FOUR} fill="url(#aw-a)" stroke={INK} strokeWidth="2.4" />
        </g>
      ))}

      {/* 0: the round window he works in */}
      <circle cx="607" cy="207" r="180" fill={INK} />
      <circle cx="600" cy="200" r="180" fill={PAPER} />
      <circle cx="600" cy="200" r="180" fill="url(#aw-c)" stroke={INK} strokeWidth="2.4" />
      <g transform="translate(600 200)">
        <g className="aw-ring" stroke={PAPER} strokeWidth="7" strokeLinecap="round">
          {Array.from({ length: 24 }, (_, i) => <path key={i} d="M0 -170 V-156" transform={`rotate(${i * 15})`} />)}
        </g>
      </g>
      <circle cx="600" cy="200" r="146" fill={PAPER} stroke={INK} strokeWidth="2.4" />
      <circle cx="600" cy="200" r="139" fill="url(#aw-b)" opacity=".28" />

      {/* clock */}
      <g transform="translate(522 132)" stroke={INK} strokeLinecap="round">
        <circle r="25" fill={PAPER} strokeWidth="2.2" />
        <path d="M0 -20 V-17 M20 0 H17 M0 20 V17 M-20 0 H-17" strokeWidth="2" />
        <g className="aw-hour"><path d="M0 0 L8 6" strokeWidth="3" /></g>
        <g className="aw-minute"><path d="M0 0 V-14" strokeWidth="2" /></g>
      </g>

      {/* body: shirt, apron, collar */}
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M574 360 C570 300 572 254 614 240 H668 C708 254 712 300 710 360Z" fill={PAPER} />
        <path d="M574 360 C570 300 572 254 614 240 H668 C708 254 712 300 710 360Z" fill="url(#aw-a)" />
        <path d="M612 360 V286 H672 V360Z" fill={INK} />
        <path d="M616 288 L620 241 M668 288 L664 241" strokeWidth="7" />
        <path d="M628 212 V244 Q641 256 654 244 V212Z" fill={PAPER} />
        <path d="M624 238 L641 256 L632 266 L616 243Z M658 238 L641 256 L650 266 L666 243Z" fill={PAPER} />
        <path d="M632 304 H654 V322 H632Z" fill="none" stroke={PAPER} strokeWidth="1.6" />
      </g>

      {/* head: cap, glasses, moustache, a pencil behind the ear */}
      <g transform="translate(641 222)">
        <g className="aw-head">
          <g transform="translate(-641 -222)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
            <ellipse cx="672" cy="188" rx="7" ry="10" fill={PAPER} />
            <path d="M609 172 C607 206 618 228 640 228 C662 228 674 206 673 170Z" fill={PAPER} />
            <path d="M674 168 V184 L664 194 V168Z" fill={INK} />
            <path d="M650 176 L692 164" strokeWidth="5.5" />
            <path d="M651 176 L690 165" stroke="#8ab4ff" strokeWidth="2.6" />
            <circle cx="620" cy="185" r="9.5" fill="#fff" /><circle cx="645" cy="185" r="9.5" fill="#fff" />
            <path d="M629.5 184 H635.5 M654.5 184 L666 181" fill="none" />
            <circle cx="618" cy="188" r="2.6" fill={INK} stroke="none" /><circle cx="643" cy="188" r="2.6" fill={INK} stroke="none" />
            <path d="M630 190 C622 197 624 202 632 201" fill="none" />
            <path d="M632 204 C624 201 613 206 609 214 C618 216 627 214 632 209 C638 214 648 216 656 212 C651 205 640 201 632 204Z" fill={INK} strokeWidth="1" />
            <path d="M606 172 C602 128 676 122 677 170 C652 164 628 166 606 172Z" fill={INK} />
            <path d="M614 160 C616 146 626 138 638 136" fill="none" stroke={PAPER} strokeWidth="1.6" opacity=".8" />
            <path d="M632 166 C608 162 588 166 577 178 C594 182 616 178 634 172Z" fill={INK} />
          </g>
        </g>
      </g>
      <g transform="translate(641 113)">
        <text className="aw-ask" textAnchor="middle" fontSize="50" fontWeight="700" fill={INK}>?</text>
      </g>

      {/* crank */}
      <path d="M748 352 L756 284 H788 L796 352Z" fill={PAPER} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M748 352 L756 284 H788 L796 352Z" fill="url(#aw-c)" />
      <g transform={`translate(${CRANK[0]} ${CRANK[1]})`}>
        <g className="aw-crank" stroke={INK}>
          <circle r="25" fill={PAPER} strokeWidth="2.4" />
          <path d="M-22 0 H22 M0 -22 V22" strokeWidth="3.4" />
          <circle r="6" fill={INK} />
        </g>
      </g>
      <Arm name="aw-ca" shoulder={RIGHT_SHOULDER} />

      {/* belt */}
      <path d="M-900 346 H2100 V420 H-900Z" fill="#e4e7ec" />
      <g className="aw-belt">
        <path d="M-2100 346 H2100 V420 H-2100Z" fill="url(#aw-tread)" />
        {SLOTS.map((s) => <Place key={s} slot={s} />)}
      </g>
      <path d="M-900 346 H2100" stroke={INK} strokeWidth="2.4" />
      {LEGS.map((x) => <path key={x} d={`M${x} 436 h22 l6 62 h-34Z`} fill={PAPER} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />)}
      {LEGS.map((x) => <path key={x} d={`M${x} 436 h22 l6 62 h-34Z`} fill="url(#aw-a)" />)}
      {ROLLERS.map((x) => (
        <g key={x} transform={`translate(${x} 450)`}>
          <circle r="15" fill={PAPER} stroke={INK} strokeWidth="2.2" />
          <g className="aw-roller"><path d="M-9 0 H9 M0 -9 V9" stroke={INK} strokeWidth="2.4" strokeLinecap="round" /></g>
        </g>
      ))}
      <path d="M-900 420 H2100 V438 H-900Z" fill={INK} />
      <path d="M-900 429 H2100" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0 26" opacity=".8" />
      <path d="M-900 498 H2100" stroke={INK} strokeWidth="4" />

      {/* stamping arm, in front of the belt */}
      <g className="aw-hit" stroke={INK} strokeWidth="3" strokeLinecap="round">
        <path d={`M${HAND_X - 34} 372 l-13 -8 M${HAND_X - 26} 358 l-8 -13 M${HAND_X + 34} 372 l13 -8 M${HAND_X + 38} 388 l15 1 M${HAND_X - 38} 388 l-15 1`} />
      </g>
      <Arm name="aw-sa" shoulder={LEFT_SHOULDER}>
        <path d="M-6 -16 H6 V24 H-6Z" fill={INK} />
        <circle cy="-17" r="9" fill={INK} />
        <path d="M-22 24 H22 V35 Q0 43 -22 35Z" fill={PAPER} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M-22 31 V35 Q0 43 22 35 V31 Q0 39 -22 31Z" fill={INK} />
      </Arm>
    </svg>
  );
}
