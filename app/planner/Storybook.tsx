import { memo } from 'react';
import { enumerate, type Period, type Season } from './dates';
import { random } from './Scenery';

type StoryProps = { phone: boolean; season: Season; period: Period; uid: string };

const ink = 'var(--story-ink)';
const cream = 'var(--snow)';
const gold = 'var(--butter)';
const pink = 'var(--blush)';
const mix = (a: string, amount: number, b: string) => `color-mix(in srgb, ${a} ${amount}%, ${b})`;
const line = mix(ink, 68, 'var(--peak-mid)');
const distance = mix(ink, 38, 'var(--ridge-light)');
const light = mix(cream, 72, gold);
const place = (x: number, y: number, scale = 1) => `translate(${x} ${y}) scale(${scale})`;

function Luminary({ night }: { night: boolean }) {
  return night ? (
    <g stroke={line} strokeWidth="2.7" fill="#fff3c0">
      <path d="M10-30C-18-42-43-12-29 16C-14 42 22 39 32 10Q34 5 29 7C6 17-14-7 10-26Q13-29 10-30Z" />
      <ellipse cx="-16" cy="15" rx="6" ry="3.5" fill={pink} stroke="none" />
      <path d="M-22 7q4 5 8-1m0 6q3 3 5-1" fill="none" />
    </g>
  ) : (
    <g stroke={line} fill="none" strokeWidth="2.8">
      {enumerate(11).map((i) => (
        <path
          key={i}
          transform={`rotate(${i * (360 / 11) + 8})`}
          d={i % 3 === 0 ? 'M0-41l1-11' : 'M0-42l-.5-6'}
        />
      ))}
      <path d="M-8-33C10-39 32-26 34-4C38 18 21 35 0 35C-20 36-36 22-35 0C-34-15-24-27-14-31" fill={gold} />
      <path d="M-27-11q4-10 15-13" stroke={light} strokeWidth="4" />
      <path d="M-16 0q4 5 8 0M8 0q4 5 8 0M-4 5q4 5 8 0" />
      <g fill={pink} stroke="none">
        <ellipse cx="-17" cy="9" rx="7" ry="4" />
        <ellipse cx="17" cy="9" rx="7" ry="4" />
      </g>
    </g>
  );
}

// All stamps use a local prefix so the wardrobe preview and the full-size scene can coexist.
function Stamps({ season, uid }: Pick<StoryProps, 'season' | 'uid'>) {
  const snow = season === 'winter';
  const foliage = season === 'autumn' ? gold : season === 'spring' ? pink : 'var(--leaf)';
  const shadow = mix(ink, 18, foliage);
  const pine = mix('var(--tree-light)', 60, 'var(--field-a)');
  return (
    <defs>
      <path id={uid + 'star'} fill={light} d="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z" />
      <g id={uid + 'cloud'} stroke={distance} strokeWidth="2.2">
        <path
          fill="var(--cloud)"
          d="M10 36C-5 36-4 19 11 19C14 8 24 6 31 10C40-7 61-3 63 13C69 9 80 11 82 21C94 19 102 36 85 36Q49 38 10 36Z"
        />
        <path
          fill="none"
          d="M24 30q16 1 25 0m6 0h3"
          stroke="var(--snow-side)"
          strokeWidth="3.2"
          opacity=".77"
        />
      </g>
      <g id={uid + 'fir'} stroke={ink} strokeWidth="2.9">
        <ellipse rx="27" ry="4" fill={ink} stroke="none" opacity=".14" />
        <path fill={gold} d="M-3 0l-2-25H5L3 0Z" />
        <path
          fill={pine}
          d="M-16-57C-23-56-22-63-16-71L-4-92Q1-99 6-90L18-68Q26-55 14-57C31-38 31-32 20-33C41-8 31-7 4-10C-17-7-40-6-26-24L-19-34C-33-30-29-39-16-57Z"
        />
        <path
          fill={snow ? cream : 'none'}
          d="M-15-57Q-3-55 4-58Q9-56 14-57M-19-34Q-11-33-3-36Q7-32 20-33"
        />
        {snow && (
          <path
            fill={cream}
            strokeWidth="2.2"
            d="M-16-71-4-92Q1-99 6-90L18-68Q9-63 5-69Q1-62-6-67Q-13-64-16-71ZM-21-49Q-7-45 0-49Q13-46 20-50L25-43Q14-38 8-44Q2-39-6-44Q-13-39-26-42ZM-24-26Q-14-21-6-26Q7-21 23-27L28-21Q17-16 12-20Q5-13-2-20Q-10-16-15-20Q-20-16-29-19Z"
          />
        )}
        <path
          fill="none"
          d="M-7-79l-3 6M-15-42l3-5M1-24l4 6"
          stroke={cream}
          strokeWidth="2.4"
          opacity=".75"
        />
      </g>
      <g id={uid + 'tree'} stroke={ink} strokeWidth="2.9">
        <ellipse rx="30" ry="4" fill={ink} stroke="none" opacity=".14" />
        <path
          fill={shadow}
          d="M-27-40C-49-44-44-75-30-76C-31-90-17-96-11-92C-2-105 16-100 19-89C31-91 39-78 36-70C51-60 45-39 30-39C27-29 9-29 1-35C-8-27-23-29-27-40Z"
        />
        <path
          fill={foliage}
          stroke="none"
          d="M-35-48Q-48-67-28-75Q-27-93-10-90Q1-105 17-87Q32-89 34-70Q23-54 15-59Q12-44-4-49Q-18-39-24-46Q-32-42-35-48Z"
        />
        <path
          stroke={light}
          strokeWidth="4"
          fill="none"
          d="M-31-66q0-5 7-5M-19-78q2-5 7-4M5-85h1M15-71h1"
        />
        <path fill="none" d="M-2-1Q-1-38-3-61M-16-51l14 10M-1-34l21-20M-10-47v-8m22 8-1-11" />
      </g>
      <g id={uid + 'daisy'}>
        <path d="M0 16Q0 3-2 0M0 13l6-5M-1 10l-6-4" fill="none" stroke={line} strokeWidth="2.1" />
        <path
          fill={season === 'autumn' ? pink : cream}
          d="M0-6C3-14 12-9 7-3C15-3 14 7 5 5C5 13-5 12-5 5C-15 6-14-5-6-4C-9-12-1-13 0-6Z"
          stroke={line}
          strokeWidth="1.7"
        />
        <circle r="3.5" fill={gold} />
      </g>
      <g id={uid + 'grass'} fill="none" stroke="var(--field-ink)" strokeWidth="2.5">
        <path d="M-6-6l4 6M1-2l1-9M6-1l4-5" />
      </g>
    </defs>
  );
}

function Above({ phone, period, uid }: StoryProps) {
  const night = period === 'night';
  const cx = phone ? 58 : 544;
  const cy = phone
    ? 132 + (period === 'evening' ? 24 : period === 'morning' ? 10 : 0)
    : 299 + (period === 'evening' ? 9 : period === 'morning' ? 5 : 0);
  const clouds = phone
    ? [
        [289, 55, 0.81],
        [3, 197, 0.53],
        [354, 122, 0.6],
      ]
    : [
        [-24, 133, 1.6],
        [95, 319, 1.04],
        [844, 136, 0.89],
        [985, 245, 1.18],
        [1347, 154, 1.29],
      ];
  const stars = phone
    ? [
        [92, 63, 0.76],
        [128, 149, 0.5],
        [246, 99, 0.7],
        [318, 157, 0.52],
        [19, 94, 0.38],
      ]
    : [
        [96, 239, 1.13],
        [462, 297, 0.9],
        [654, 208, 0.78],
        [906, 212, 0.96],
        [1016, 128, 0.6],
        [1359, 240, 1.18],
      ];
  return (
    <g>
      <defs>
        <linearGradient id={uid + 'sky'} x2="0" y2="1">
          <stop stopColor="var(--sky-top)" />
          <stop offset=".54" stopColor="var(--sky-bottom)" />
          <stop offset="1" stopColor={night ? 'var(--sky-bottom)' : mix('var(--sky-c)', 65, cream)} />
        </linearGradient>
        <radialGradient id={uid + 'halo'}>
          <stop stopColor="var(--glow)" stopOpacity={night ? 0.33 : 0.95} />
          <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-1" y="-1" width={phone ? 392 : 1514} height={phone ? 418 : 520} fill={`url(#${uid}sky)`} />
      <circle cx={cx} cy={cy} r={phone ? 150 : 255} fill={`url(#${uid}halo)`} />
      {night &&
        enumerate(phone ? 26 : 69).map((n) => (
          <circle
            key={n}
            cx={random(n + 200) * (phone ? 389 : 1510)}
            cy={45 + random(n + 74) * (phone ? 201 : 281)}
            r={0.55 + random(n + 102) * 1.24}
            fill={cream}
            className="twinkle"
            style={{ animationDelay: -(n % 11) * 0.3 + 's' }}
          />
        ))}
      {stars.map(([x, y, s]) => (
        <g transform={place(x, y, s)} key={x}>
          <use
            href={'#' + uid + 'star'}
            stroke={night ? 'none' : distance}
            strokeWidth="1.5"
            className="twinkle"
          />
        </g>
      ))}
      <g transform={place(cx, cy, phone ? 0.74 : 1)}>
        <g className={phone ? 'phone-luminary' : ''}>
          <Luminary night={night} />
        </g>
      </g>
      {clouds.map(([x, y, s], i) => (
        <g key={x} transform={place(x, y, s)} opacity={night ? 0.58 : 0.96}>
          <g className={i % 2 ? 'drift slow' : 'drift'}>
            <use href={'#' + uid + 'cloud'} />
          </g>
        </g>
      ))}
    </g>
  );
}

// Same summit as the route, with wider slopes on the portrait canvas.
function Peaks({ phone, uid }: Pick<StoryProps, 'phone' | 'uid'>) {
  const ridge = 'var(--ridge-light)';
  return (
    <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="2.8">
      <defs>
        <linearGradient id={uid + 'face'} x1=".22" y1=".13" x2=".53" y2=".99">
          <stop stopColor="var(--peak-light)" />
          <stop offset="1" stopColor="var(--peak-mid)" />
        </linearGradient>
        <linearGradient id={uid + 'fog'} x2="0" y2="1">
          <stop stopColor="var(--veil)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--veil)" stopOpacity=".65" />
        </linearGradient>
      </defs>
      <path
        d={
          phone
            ? 'M-3 259Q14 225 49 254Q106 308 153 216Q223 154 284 236C353 144 359 170 394 223V440H-3Z'
            : 'M-6 305Q39 307 71 363C181 242 227 217 337 368Q384 428 445 373C502 318 524 383 588 371Q662 355 712 295L943 350C1014 349 1072 264 1122 274S1232 393 1273 363C1385 246 1430 262 1518 317V541H-6Z'
        }
        fill={mix(ridge, 58, 'var(--cloud)')}
        stroke={distance}
      />
      <path
        d={
          phone
            ? 'M-4 307C55 366 54 181 117 227Q144 246 182 336L230 380C291 240 352 180 394 267V475H-4Z'
            : 'M-4 391Q58 294 113 373Q181 474 249 428Q367 312 454 422C529 487 570 275 659 343L855 319C947 235 1016 485 1093 379C1161 279 1214 382 1263 405Q1300 430 1358 389C1464 334 1477 368 1518 417V551H-4Z'
        }
        fill={ridge}
        stroke={distance}
      />
      <path
        d={
          phone
            ? 'M-2 324Q26 281 71 347L238 357Q300 254 345 323Q365 345 392 294V449H-2Z'
            : 'M-2 492C63 379 85 427 168 399Q238 347 273 435Q313 475 351 446Q440 383 529 450T651 440L919 479Q966 395 1049 444Q1116 478 1174 405T1297 426Q1349 478 1389 435Q1468 378 1519 439V540H-2Z'
        }
        fill={mix('var(--ridge-dark)', 77, ridge)}
        stroke={distance}
      />
      <g transform={phone ? 'translate(199 126) scale(.788 .935)' : 'translate(771 212)'}>
        <path
          stroke={line}
          strokeWidth="3.6"
          fill={`url(#${uid}face)`}
          d="M-220 341C-218 278-157 181-126 133C-79 63-69-1 0 0C45-1 53 28 88 71C132 133 201 191 226 340Z"
        />
        <path
          fill="var(--peak-dark)"
          opacity=".61"
          d="M32 18C75 47 81 77 113 106Q208 226 224 337L119 336C136 255 81 211 77 145Q70 53 32 18Z"
        />
        <path
          fill="none"
          stroke={cream}
          strokeWidth="10"
          opacity=".31"
          d="M-46 49Q-70 104-91 129M-102 148Q-120 172-120 174"
        />
        <path
          stroke={line}
          strokeWidth="3.8"
          fill={cream}
          d="M-100 84C-74 40-61 1-3 0C47-2 57 33 94 76C104 90 90 104 76 95C62 86 53 87 51 97C48 112 35 112 27 102C14 83 11 75-4 84C-20 96-27 111-40 99C-52 86-49 60-70 80C-84 95-102 101-100 84Z"
        />
        <path
          fill="var(--snow-side)"
          opacity=".78"
          d="M21 6C47 12 66 47 92 77C100 88 92 101 76 92C67 86 58 83 49 90C64 73 41 26 21 6Z"
        />
        <g stroke={line} strokeWidth="3.5" fill="none" opacity=".6">
          <path d="M-79 117l-5 7m16-5-4 6M90 139l6 5m0-13 5 4M-140 237l6-9m-19 10 7-12M-105 275l3-6M154 231l-5-7m-2 10-6-8" />
        </g>
        <path d="M-41 31l-4 5m16-13-4 5m65 16 3 5" stroke="var(--snow-side)" strokeWidth="5" />
      </g>
      <rect x="-1" y={phone ? 296 : 398} width={phone ? 392 : 1515} height="145" fill={`url(#${uid}fog)`} />
    </g>
  );
}

function Cottage({ snow }: { snow: boolean }) {
  return (
    <g stroke={ink} strokeWidth="2.8">
      <ellipse cy="1" rx="59" ry="7" fill={ink} stroke="none" opacity=".18" />
      <g transform="translate(23 -83) scale(.62)" stroke="none">
        <g className="smoke" fill={cream}>
          <circle r="8" />
          <circle cx="7" cy="-21" r="10" />
        </g>
      </g>
      <path fill={pink} d="M18-52l-1-27h13l1 28Z" />
      <path fill={light} d="M15-80h17v5H15Z" strokeWidth="1.7" />
      <path fill={light} d="M-43-31Q-19-92 44-33L42-1Q-3 2-43 0Z" />
      <path fill={mix(gold, 70, pink)} d="M9-36H44L42-1H9Z" />
      <path fill="var(--shirt)" d="M-18-65Q5-68 31-64L53-33Q55-29 49-29L6-30-19-53-47-29Q-58-28-52-35Z" />
      <path fill="none" stroke={light} strokeWidth={snow ? 8 : 3} d="M-47-36Q-34-50-17-62Q4-64 31-61" />
      <path fill="none" stroke={line} strokeWidth="1.9" d="M4-46l6 8m-1-13 8 11M0-42l11-7M20-51l4 5" />
      <path fill={line} d="M-29 0V-16C-29-29-10-29-10-16V0Z" />
      <circle cx="-15" cy="-10" r="2" stroke="none" fill={gold} />
      <circle cx="-19" cy="-35" r="5" fill={gold} />
      <path d="M16-20H35V-6H16ZM25-20v14M16-13h19" fill={light} strokeWidth="2" />
      <path d="M14-5h23" />
      {snow && (
        <path d="M-51-3Q-41-11-32-1M-6 1Q1-7 18-3Q44-9 48-2" stroke={cream} strokeWidth="6" fill="none" />
      )}
    </g>
  );
}
function Tent() {
  return (
    <g stroke={ink} strokeWidth="2.4">
      <ellipse cy="1" rx="39" ry="4" stroke="none" fill={ink} opacity=".14" />
      <path d="M-40 1Q-30-22-10-39M46-1 14-39" fill="none" strokeWidth="1.7" />
      <path d="M-32-1Q-17-22-11-39L14-40Q21-21 36-2Z" fill={gold} />
      <path d="M-31-1Q-14-26-11-39Q-5-19 11-1Z" fill={pink} />
      <path d="M-21-2Q-15-11-11-22L0-1Z" fill={line} strokeWidth="2" />
      <path d="M10-32l9 17m-16-16 6 12" stroke={light} strokeWidth="3.3" />
    </g>
  );
}

function Valley({ phone, season, uid }: StoryProps) {
  const snow = season === 'winter';
  const leafy = snow ? 'fir' : 'tree';
  const sideTrees: [number, number, number, string][] = phone
    ? [
        [15, 421, 0.68, leafy],
        [41, 425, 0.42, 'fir'],
        [353, 421, 0.51, leafy],
        [385, 434, 0.78, 'fir'],
      ]
    : [
        [-8, 524, 1.08, leafy],
        [389, 510, 0.69, 'fir'],
        [438, 521, 1.09, leafy],
        [477, 527, 0.78, 'fir'],
        [529, 515, 0.66, leafy],
        [950, 526, 0.81, 'fir'],
        [985, 522, 0.59, 'fir'],
        [1153, 516, 0.93, leafy],
        [1204, 529, 0.71, 'fir'],
        [1246, 517, 0.81, leafy],
        [1460, 528, 1.21, leafy],
      ];
  const accents = phone
    ? [
        [14, 475],
        [35, 461],
        [68, 488],
        [293, 456],
        [355, 475],
        [373, 461],
      ]
    : [
        [167, 559],
        [387, 582],
        [418, 560],
        [479, 580],
        [545, 551],
        [576, 576],
        [913, 574],
        [960, 555],
        [1024, 582],
        [1063, 566],
        [1104, 579],
        [1193, 568],
        [1220, 554],
        [1302, 591],
        [1440, 555],
      ];
  const stamp = (id: string) => '#' + uid + id;
  return (
    <g>
      <defs>
        <linearGradient id={uid + 'ground'} x2="0" y2="1">
          <stop stopColor="var(--field-a)" />
          <stop offset="1" stopColor="var(--field-b)" />
        </linearGradient>
      </defs>
      <path
        d={
          phone
            ? 'M-2 413Q111 401 195 415T392 399V542H-2Z'
            : 'M-2 487Q219 517 368 499C546 479 776 534 978 502S1288 518 1514 490V640H-2Z'
        }
        stroke={line}
        strokeOpacity=".83"
        strokeWidth="2.5"
        fill="var(--far-ground)"
      />
      {sideTrees.map(([x, y, s, id]) => (
        <use key={x} href={stamp(id)} transform={place(x, y, s)} />
      ))}
      <path
        d={
          phone
            ? 'M-2 438Q198 458 392 430V542H-2Z'
            : 'M-2 535Q114 566 407 543C673 520 871 564 1104 532Q1376 508 1514 534V642H-2Z'
        }
        stroke="var(--field-ink)"
        strokeOpacity=".57"
        strokeWidth="2.2"
        fill={`url(#${uid}ground)`}
      />
      <g transform={phone ? place(306, 428, 0.57) : place(1068, 542, 1.09)}>
        <Cottage snow={snow} />
      </g>
      <g transform={phone ? place(61, 466, 0.77) : place(627, 575, 1.03)}>
        <Tent />
      </g>
      {!phone && (
        <>
          <use href={stamp('fir')} transform={place(28, 608, 1.38)} />
          <use href={stamp('fir')} transform={place(91, 602, 1.78)} />
          <use href={stamp('fir')} transform={place(1316, 612, 1.2)} />
          <use href={stamp('fir')} transform={place(1378, 605, 1.6)} />
          <use href={stamp(leafy)} transform={place(1510, 603, 1.35)} />
        </>
      )}
      {accents.map(([x, y], i) =>
        snow ? (
          <path
            key={x}
            transform={place(x, y, random(i) * 0.5 + 0.5)}
            fill="none"
            stroke={cream}
            strokeWidth="3.4"
            d="M-12 0q10-3 21-1m6 1h2"
          />
        ) : (
          <g key={x} transform={place(x, y, phone ? 0.67 : 0.9)}>
            {i % 3 !== 1 && (
              <use href={stamp('daisy')} transform={place(0, 0, random(i + 42) * 0.38 + 0.59)} />
            )}
            <use href={stamp('grass')} transform={place(12, 13, 0.74)} />
          </g>
        ),
      )}
    </g>
  );
}
function Air({ phone, season, period }: StoryProps) {
  const winter = season === 'winter';
  return (
    <g>
      {enumerate(phone ? 13 : 28).map((i) => {
        const x =
          (i % 2 ? 1 : -1) * ((phone ? 97 : 180) + random(i + 16) * (phone ? 94 : 570)) +
          (phone ? 195 : 756);
        const y = (phone ? 150 : 270) + random(i + 6) * 270;
        return (
          <g key={i} transform={place(x, y, random(i + 32) * 0.62 + 0.38)}>
            <g
              className={season === 'summer' ? 'spark' : 'sway'}
              style={{ animationDelay: -i * 1.61 + 's' }}
            >
              {winter || season === 'summer' ? (
                <circle
                  r={winter ? 3.5 : 2.6}
                  fill={winter ? '#fff' : period === 'night' ? '#fff3a4' : light}
                />
              ) : (
                <path
                  transform={`rotate(${i * 57})`}
                  d="M-6 0Q-2-6 6 0Q-2 6-6 0"
                  fill={season === 'spring' ? pink : gold}
                  stroke={line}
                  strokeOpacity=".45"
                  strokeWidth="1.2"
                />
              )}
            </g>
          </g>
        );
      })}
    </g>
  );
}

export const Storybook = memo(function Storybook(props: StoryProps) {
  const { phone, uid } = props;
  return (
    <g transform={phone ? undefined : 'scale(2)'} strokeLinejoin="round" strokeLinecap="round">
      <Stamps {...props} />
      {!phone && (
        <defs>
          <linearGradient id={uid + 'fade'} x2="0" y2="1">
            <stop offset=".919" stopColor="white" />
            <stop offset="1" stopColor="black" />
          </linearGradient>
          <mask id={uid + 'mask'}>
            <rect width="1512" height="640" fill={`url(#${uid}fade)`} />
          </mask>
        </defs>
      )}
      <g mask={phone ? undefined : `url(#${uid}mask)`}>
        <Above {...props} />
        <g style={{ filter: 'var(--terrain-filter)' }}>
          <Peaks {...props} />
          <Valley {...props} />
        </g>
        <Air {...props} />
      </g>
    </g>
  );
});
