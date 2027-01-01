import { memo, useSyncExternalStore } from 'react';
import { Grove, Cabin, CampLight, Tent } from './Scenery';
import { enumerate, type Period, type Season } from './dates';

const query = '(max-width: 610px)';
function listen(notify: () => void) {
  const media = matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}
export const usePortrait = () =>
  useSyncExternalStore(
    listen,
    () => matchMedia(query).matches,
    () => false,
  );

// The route and the hiker share a coordinate system, even as the phone changes height.
// Milestones follow the bends. Arc-length interpolation keeps each leg fluid.
const bends = [
  [0, 122, 461.5],
  [0.22, 277, 418, 190, 460, 276, 448],
  [0.4, 179, 380, 279, 400, 230, 395],
  [0.54, 201, 321, 122, 364, 145, 340],
  [0.65, 253, 291, 235, 309, 260, 302],
  [0.77, 171, 237, 251, 262, 175, 264],
  [0.88, 218, 193, 164, 216, 227, 213],
  [1, 199, 126, 210, 166, 199, 162],
];
const path =
  'M122 461.5' +
  bends
    .slice(1)
    .map(([, x, y, a, b, c, d]) => 'C' + [a, b, c, d, x, y].join(' '))
    .join(' ');
function sampleRoute() {
  let length = 0;
  const points = [{ x: bends[0][1], y: bends[0][2], length: 0, at: 0, left: false }];
  for (let segment = 1; segment < bends.length; segment++) {
    const [from, x, y] = bends[segment - 1],
      [to, tx, ty, ax, ay, bx, by] = bends[segment];
    const first = points.length,
      base = length;
    for (let i = 1; i <= 120; i++) {
      const t = i / 120,
        u = 1 - t;
      const px = x * u ** 3 + 3 * ax * u * u * t + 3 * bx * u * t * t + tx * t ** 3;
      const py = y * u ** 3 + 3 * ay * u * u * t + 3 * by * u * t * t + ty * t ** 3;
      const prev = points[points.length - 1];
      length += Math.hypot(px - prev.x, py - prev.y);
      points.push({ x: px, y: py, length, at: to, left: px < prev.x });
    }
    for (let i = first; i < points.length; i++)
      points[i].at = from + ((to - from) * (points[i].length - base)) / (length - base);
  }
  return { points, length };
}
const route = sampleRoute();
export function portraitPoint(progress: number) {
  const p = route.points.find((p) => p.at >= progress) || route.points[route.points.length - 1];
  return { ...p, distance: (p.length / route.length) * 100 };
}
const dots = enumerate(75, 1).map(
  (i) =>
    route.points.find((p) => p.length >= (route.length * i) / 75) || route.points[route.points.length - 1],
);
const checkpoints = [
  { x: 257, y: 440, height: 25, at: 0.17 },
  { x: 226, y: 309, height: 22, at: 0.59 },
  { x: 171, y: 237, height: 23, at: 0.77 },
  { x: 199.6, y: 126.5, height: 33, at: 1 },
];

export function PortraitTrail({ value }: { value: number }) {
  const { distance } = portraitPoint(value);
  return (
    <g>
      {dots.map(
        ({ x, y, at }, i) =>
          at > value && (
            <circle className="trail-dot" key={i} cx={x} cy={y} r={2.2 - i * 0.004} fill="#fffdfa" />
          ),
      )}
      {value > 0 && (
        <path
          d={path}
          pathLength="100"
          strokeDasharray={distance + ' 101'}
          fill="none"
          stroke="var(--p-trail)"
          strokeWidth="4.15"
          strokeLinecap="round"
        />
      )}
      {checkpoints.map(({ x, y, height, at }) => (
        <g key={at} transform={'translate(' + x + ' ' + (y - height) + ') scale(' + height / 25 + ')'}>
          <path d="M0 0V25" stroke="#50343a" strokeWidth="1.55" strokeLinecap="round" />
          <path
            className="flag-fabric"
            fill={value >= at ? 'var(--p-trail)' : '#fffefe'}
            d="M.45 0L18 6.1.45 12.1Z"
          />
        </g>
      ))}
    </g>
  );
}

const seed = (n: number) => Math.abs(Math.sin((n + 0.8) * 173.29) * 10531) % 1;
function Weather({ season, night }: { season: Season; night: boolean }) {
  const winter = season === 'winter',
    summer = season === 'summer';
  return (
    <>
      {enumerate(winter ? 32 : summer ? 12 : 10).map((i) => {
        const v = seed(i + 3),
          x = i % 2 === 0 ? 10 + v * 94 : 298 + v * 90,
          y = summer ? 349 + seed(i + 4) * 107 : 80 + seed(i + 5) * 342;
        return (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <g
              className={summer ? 'spark' : 'sway'}
              style={{
                animationDelay: -(i * 3.41) + 's',
                animationDuration: (summer ? 3 : 10) + v * 6 + 's',
              }}
            >
              {winter ? (
                <circle fill="#fff" r={0.9 + v * 1.45} />
              ) : summer ? (
                <circle fill={night ? '#fff5ad' : '#fff8bd'} r={0.7 + v * 1.2} />
              ) : (
                <path
                  transform={'rotate(' + i * 37 + ')'}
                  fill={season === 'spring' ? (i % 2 ? '#ffb5ce' : '#fff3f1') : '#d67142'}
                  d="M-4 0Q.2-4.6 4.2 0Q.2 3.5-4 0Z"
                />
              )}
            </g>
          </g>
        );
      })}
    </>
  );
}

type Setting = { season: Season; period: Period; uid: string };
export const PortraitLandscape = memo(function PortraitLandscape({ season, period, uid }: Setting) {
  const night = period === 'night',
    day = period === 'day',
    snow = season === 'winter';
  const gradient = (key: string) => 'url(#' + uid + key + ')';
  const sunX = day ? 60 : period === 'morning' ? 47 : 14;
  const sunY = day ? 106 : period === 'morning' ? 182 : 211;
  return (
    <g>
      <defs>
        <CampLight uid={uid} />
        <linearGradient id={uid + 'dawn'} gradientUnits="userSpaceOnUse" y1="0" x2="0" y2="338">
          <stop stopColor="var(--p-sky)" />
          <stop offset=".35" stopColor="var(--p-mid)" />
          <stop offset="1" stopColor="var(--p-haze)" />
        </linearGradient>
        <radialGradient id={uid + 'glow'}>
          <stop stopColor="var(--p-glow)" stopOpacity=".92" />
          <stop offset=".55" stopColor="var(--p-glow)" stopOpacity=".46" />
          <stop offset="1" stopColor="var(--p-glow)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={uid + 'rock'} x2="0" y2="1">
          <stop stopColor="var(--p-ridge)" />
          <stop offset="1" stopColor="var(--p-shadow)" />
        </linearGradient>
        <linearGradient id={uid + 'face'} x2=".15" y2=".94">
          <stop stopColor="var(--p-slope)" />
          <stop offset="1" stopColor="var(--p-base)" />
        </linearGradient>
        <linearGradient id={uid + 'mist'} x2="0" y2="1">
          <stop stopColor="var(--p-fog)" stopOpacity="0" />
          <stop offset=".63" stopColor="var(--p-fog)" stopOpacity=".23" />
          <stop offset="1" stopColor="var(--p-fog)" stopOpacity=".81" />
        </linearGradient>
        <linearGradient id={uid + 'grass'} x2="0" y2="1">
          <stop stopColor="var(--p-lawn)" />
          <stop offset="1" stopColor="var(--p-grass)" />
        </linearGradient>
        <g id={uid + 'pine'}>
          <path d="M-1.8-16h3.6V0h-3.6z" fill="var(--p-trunk)" />
          <path d="M0-69 10-51 5-51 17-32 10-32 22-10H-22L-11-32H-17L-5-51H-10Z" fill="var(--p-pine)" />
          <path d="M0-69V-10H-22L-11-32H-17L-5-51H-10Z" fill="var(--p-pine-light)" />
          {snow && (
            <path
              fill="#fffcfa"
              d="M0-69 10-51 4-53 -1-50 -5-54 -10-51ZM-8-46Q0-42 8-46L16-32 9-36 3-32 -2-35 -9-33 -15-34ZM-14-28Q0-22 14-28L21-12 11-16 5-12 1-16 -7-13 -14-16 -21-12Z"
            />
          )}
        </g>
        <path
          id={uid + 'cloud'}
          fill="var(--p-cloud)"
          d="M0 28Q0 24 10 22Q12 11 23 12C31-5 51-2 56 11Q64 10 68 19Q77 21 77 27C77 40 0 40 0 28Z"
        />
      </defs>
      <path fill={gradient('dawn')} d="M-6-80H396V428H-6Z" />
      {night ? (
        <>
          {enumerate(53).map((i) => (
            <circle
              className="twinkle"
              style={{ animationDelay: -(i % 9) * 0.75 + 's' }}
              key={i}
              cx={4 + seed(i + 26) * 382}
              cy={seed(i + 380) * 184 + 42}
              r={0.6 + seed(i + 317) * 0.9}
              fill="#fff9ed"
            />
          ))}
          <circle cx="53" cy="119" r="99" opacity=".42" fill={gradient('glow')} />
          <path className="phone-luminary" d="M53 87A31 31 0 1 0 85 129A34 34 0 0 1 53 87Z" fill="#fff2cf" />
        </>
      ) : (
        <>
          <ellipse cx={sunX} cy={sunY} rx="176" ry="167" fill={gradient('glow')} />
          <circle className="phone-luminary" cx={sunX} cy={sunY} r={day ? 27 : 43} fill="var(--p-sun)" />
        </>
      )}
      <g opacity={night ? 0.23 : 0.82}>
        <g className="phone-cloud">
          <use href={'#' + uid + 'cloud'} x="325" y="-15" />
        </g>
        <g className="phone-cloud lower-cloud">
          <use href={'#' + uid + 'cloud'} x="248" y="44" />
        </g>
      </g>
      {!night && !snow && (
        <path
          d="M116 118q4-1 6 2q1-3 5-3M99 108q4-1 6 2q1-4 5-4M121 98q3 0 5 2q1-3 4-3"
          fill="none"
          stroke="var(--p-shadow)"
          opacity=".65"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      )}
      <g style={{ filter: 'var(--p-light)' }}>
        <path d="M-3 209 88 302 253 176 390 292V423H0Z" fill="var(--p-far)" />
        <path d="M-1 321 31 284 106 339 99 420H-1Z" fill="var(--p-slope)" />
        <path d="M31 284 113 337 78 424 25 424 31 375Z" fill="var(--p-ridge)" opacity=".66" />
        <path d="M137 271 210 169 251 177 316 237 292 347Z" fill="var(--p-far)" />
        <path d="M161 283 217 175 254 193 272 222 323 192 394 292V424H145Z" fill={gradient('rock')} />
        <path d="M299 211 323 192 343 216 331 211 323 222 316 211Z" fill="var(--p-snow)" />
        <path
          d="M74 427 81 404 51 362 72 303 143 205 166 179 195 126 214 182 242 224 235 272 288 322 273 374 295 428Z"
          fill={gradient('face')}
        />
        <path
          d="M142 204 162 183 184 210 206 254 180 303 163 348 120 408 143 355 130 311 165 243Z"
          fill="var(--p-facet)"
          opacity=".62"
        />
        <path
          d="M195 126 272 211 253 198 242 214 227 201 210 215 194 193 174 213 162 196 142 205Z"
          fill="var(--p-snow)"
        />
        <path d="M195 126 271 211 254 199 242 211 236 194 220 211 218 195 204 199Z" fill="var(--p-ice)" />
        <path d="M0 279H390V430H0Z" fill={gradient('mist')} />
        <path d="M-1 414C78 418 161 419 231 412Q315 406 392 403V541H-1Z" fill="var(--p-field)" />
        <path d="M-2 454Q120 460 235 453L392 443V545H-2Z" fill={gradient('grass')} />
        {snow ? (
          <>
            <use href={'#' + uid + 'pine'} transform="translate(10 422) scale(.7)" />
            <use href={'#' + uid + 'pine'} transform="translate(31 426) scale(.45)" />
          </>
        ) : (
          <Grove
            season={season}
            trees={[
              [10, 423, 0.32],
              [38, 429, 0.19],
            ]}
          />
        )}
        <use href={'#' + uid + 'pine'} transform="translate(-4 437) scale(.59)" />
        <use href={'#' + uid + 'pine'} transform="translate(349 431) scale(.73)" />
        <use href={'#' + uid + 'pine'} transform="translate(377 437) scale(1)" />
        <g fill="none" stroke="var(--p-pine)" opacity=".38" strokeLinecap="round">
          <path d="M332 476l3-8m-5 8-2-4m-264 18-3-10m5 8 1-5m227 15 3-10" />
        </g>
        {snow ? (
          <path fill="#fff" d="M0 450q65-6 104-1Q44 447 0 452ZM294 449q54-16 100-8Z" opacity=".7" />
        ) : (
          <g opacity=".76">
            {[17, 57, 77, 309, 349, 378].map((x, i) => (
              <g transform={'translate(' + x + ' ' + (466 + seed(i) * 28) + ')'} key={x}>
                <path stroke="var(--p-pine-light)" d="M0 0l-1 6m1-3 3-2" fill="none" />
                <circle
                  r="1.9"
                  fill={season === 'spring' ? '#ffe6f1' : season === 'autumn' ? '#ffd074' : '#fff5cb'}
                />
              </g>
            ))}
          </g>
        )}
      </g>
      <g transform="translate(310 429) scale(.185) translate(-2144 -1091)">
        <Cabin uid={uid} season={season} />
      </g>
      <g transform="translate(86 465) scale(.44 .50) translate(-1309 -1147)">
        <Tent uid={uid} />
      </g>
      <Weather season={season} night={night} />
      <path d="M-35 488Q5 477 59 543L-28 572Z" fill="var(--p-pine)" opacity=".38" />
      <path d="M-4 491L61 523" fill="none" stroke="#fff" strokeWidth=".8" opacity=".55" />
      <ellipse cx="227" cy="549" rx="56" ry="42" fill="var(--p-flower)" opacity=".74" />
      <circle cx="380" cy="569" r="39" fill="var(--p-flower)" />
    </g>
  );
});
