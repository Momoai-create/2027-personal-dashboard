import { usePicture } from './PortraitTint';
import { en, t } from './locale';
import { memo, useEffect, useState, useRef, type CSSProperties } from 'react';
import { type Season, type Period, enumerate } from './dates';
import type { Avatar, Portrait } from './schema';
import { Storybook } from './Storybook';
import { Hiker } from './Hiker';
import { random, Grove, CampLight, Cabin, Tent } from './Scenery';
import { PortraitLandscape, PortraitTrail, portraitPoint, usePortrait } from './PortraitScene';

type Weather = { season: Season; period: Period };

const trailCurves = [
  [1387, 1138, 1576, 1153, 1752, 1117, 1745, 1041],
  [1745, 1041, 1741, 986, 1390, 988, 1397, 903],
  [1397, 903, 1402, 809, 1680, 842, 1676, 756],
  [1676, 756, 1673, 702, 1481, 719, 1485, 659],
  [1485, 659, 1488, 605, 1594, 593, 1578, 551],
  [1578, 551, 1558, 512, 1540, 489, 1542, 433],
];
function pathPoints() {
  let length = 0;
  const points: { x: number; y: number; length: number }[] = [];
  for (const c of trailCurves)
    for (let i = 0; i <= 160; i++) {
      const t = i / 160,
        r = 1 - t;
      const at = (k: number) =>
        c[k] * r ** 3 + 3 * c[k + 2] * r * r * t + 3 * c[k + 4] * r * t * t + c[k + 6] * t ** 3;
      const x = at(0),
        y = at(1),
        p = points[points.length - 1];
      if (p) length += Math.hypot(x - p.x, y - p.y);
      points.push({ x, y, length });
    }
  return (frac: number) =>
    points.find((p) => p.length >= Math.max(0, frac) * length) || points[points.length - 1];
}
const point = pathPoints();
const stones = enumerate(93, 1).map((i) => point(i / 93));
function Sky({ season, period }: Weather) {
  const night = period === 'night',
    clear = period === 'day';
  return (
    <g>
      <path d="M0 0H3024V1077H0Z" fill="url(#dawn)" />
      <ellipse
        cx="1167"
        cy={clear ? 570 : 712}
        rx="649"
        ry="457"
        fill="url(#halo)"
        opacity={night ? 0.35 : 1}
      />
      {night ? (
        <g>
          {enumerate(115).map((i) => (
            <circle
              key={i}
              className="twinkle"
              cx={random(i) * 3024}
              cy={random(i + 1000) * 715}
              r={random(i + 484) * 2.5 + 1}
              fill="#fff"
              style={{ animationDelay: -(i % 17) * 0.4 + 's' }}
            />
          ))}
          <path fill="#fff6d4" d="M1820 426a69 69 0 1 0 92 84a70 68 0 0 1-92-84Z" />
        </g>
      ) : (
        <circle
          cx="1170"
          cy={clear ? 571 : period === 'morning' ? 659 : 734}
          r={clear ? 62 : 70}
          fill="var(--sun)"
        />
      )}
      <g opacity={night ? 0.53 : 0.9}>
        <g className="drift">
          <use href="#cloud" transform="translate(1814 124) scale(.51)" />
          <use href="#cloud" transform="translate(2002 287)" />
        </g>
        <g className="drift slow">
          <use href="#cloud" transform="translate(1642 256) scale(.61)" />
          <use href="#cloud" transform="translate(2650 122) scale(.76)" />
        </g>
      </g>
      {!night && season !== 'winter' && (
        <g stroke="var(--peak-dark)" opacity=".8" strokeWidth="4" strokeLinecap="round" fill="none">
          <path
            transform={en ? 'translate(30 101)' : undefined}
            d="M1325 506q13-4 21 8q4-10 16-11M1258 470q16-2 21 9q5-13 18-14M1335 449q9 0 14 7q4-10 13-11"
          />
        </g>
      )}
    </g>
  );
}
function WeatherEffects({ season, period }: Weather) {
  const snow = season === 'winter',
    fireflies = season === 'summer',
    petal = season === 'spring';
  return (
    <g aria-hidden="true" className="particles">
      {enumerate(snow ? 66 : fireflies ? 28 : 34).map((i) => {
        const x = random(i + 23) * 3024,
          y = (fireflies ? 880 : 350) + random(i + 31) * (fireflies ? 303 : 762);
        return (
          <g
            key={i}
            transform={'translate(' + x + ' ' + y + ') scale(' + (random(236 + i) * 0.62 + 0.68) + ')'}
          >
            <g
              className={fireflies ? 'spark' : 'sway'}
              style={{
                animationDelay: -random(683 + i) * 31 + 's',
                animationDuration: (fireflies ? 4 : 9) + random(i + 8) * (snow ? 9 : 6) + 's',
              }}
            >
              {fireflies ? (
                <circle r={period === 'night' ? 5 : 3} fill="#fff29e" />
              ) : snow ? (
                <circle r={random(i + 247) * 3 + 1.4} fill="#fff" opacity=".85" />
              ) : (
                <path
                  transform={'rotate(' + random(i) * 360 + ')'}
                  d="M-10 0Q2-10 12 0Q0 11-10 0"
                  opacity=".9"
                  fill={petal ? (i % 2 ? '#fff2ee' : '#ffbfde') : i % 2 ? '#e78234' : '#ffd579'}
                />
              )}
            </g>
          </g>
        );
      })}
    </g>
  );
}
function Meadow({ season }: { season: Season }) {
  if (season === 'winter')
    return (
      <g fill="#fbfbff">
        <path
          opacity=".85"
          d="M750 1152 Q1002 1075 1229 1136 Q1004 1097 750 1152M1920 1156Q2196 1106 2468 1117Q2228 1117 1920 1156"
        />
        <ellipse cx="2153" cy="1091" rx="86" ry="7" opacity=".62" />
        {enumerate(33).map((i) => (
          <circle
            key={i}
            cx={random(i + 64) * 3024}
            cy={1110 + random(i + 2) * 100}
            r={2 + random(i + 14) * 2}
          />
        ))}
      </g>
    );
  return (
    <g>
      {enumerate(season === 'summer' ? 52 : 35).map((i) => {
        const x = random(i + 5) * 3024;
        if (x > 1210 && x < 1810) return null;
        return (
          <g
            key={i}
            transform={
              'translate(' +
              x +
              ' ' +
              (1107 + random(i + 27) * 94) +
              ') scale(' +
              (random(i + 410) * 0.75 + 0.45) +
              ')'
            }
          >
            <path
              d="M0 0V22M0 17 -9 10M0 13 8 7"
              stroke="var(--field-ink)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <g
              fill={
                season === 'autumn'
                  ? '#f3b04d'
                  : season === 'spring'
                    ? '#ffe1e8'
                    : i % 2
                      ? '#fffdea'
                      : '#ffda63'
              }
            >
              {enumerate(5).map((j) => (
                <ellipse key={j} cy="-6.2" ry="6" rx="4.7" transform={'rotate(' + j * 72 + ')'} />
              ))}
            </g>
            <circle r="4" fill={season === 'autumn' ? '#a14930' : '#e49935'} />
          </g>
        );
      })}
    </g>
  );
}

const Landscape = memo(function Landscape({ season, period }: Weather) {
  return (
    <svg className="mountains" viewBox="0 0 3024 1280" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="dawn" x2="0" y2="1">
          <stop stopColor="var(--sky-top)" />
          <stop offset=".4" stopColor="var(--sky-bottom)" />
          <stop offset=".73" stopColor="var(--sky-c)" />
          <stop offset="1" stopColor="var(--sky-c)" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="var(--glow)" />
          <stop offset=".54" stopColor="var(--glow)" stopOpacity=".48" />
          <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="veil" x2="0" y2="1">
          <stop stopColor="var(--veil)" stopOpacity="0" />
          <stop offset=".19" stopColor="var(--veil)" stopOpacity=".027" />
          <stop offset="1" stopColor="var(--veil)" stopOpacity=".71" />
        </linearGradient>
        <linearGradient id="field" x2="0" y2="1">
          <stop stopColor="var(--far-ground)" />
          <stop offset="1" stopColor="var(--far-end)" />
        </linearGradient>
        <linearGradient id="ground" x2="0" y2="1">
          <stop stopColor="var(--field-a)" />
          <stop offset=".53" stopColor="var(--field-b)" />
          <stop offset="1" stopColor="var(--field-c)" />
        </linearGradient>
        <linearGradient id="mist" x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset=".93" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <mask id="fade">
          <rect width="3024" height="1280" fill="url(#mist)" />
        </mask>
        <CampLight />
        <g id="fir">
          <path fill="#292a18" d="M-5.25 116H5.25V150H-5.25Z" />
          <path
            fill="var(--tree)"
            d="M0 0Q13 19 24 32Q17 32 12 30Q19 53 33 64Q23 65 17 62Q26 87 43 96Q33 97 23 95Q32 118 51 129Q33 132 0 132Q-33 132-51 129Q-32 118-23 95Q-33 97-43 96Q-26 87-17 62Q-23 65-33 64Q-19 53-12 30Q-17 32-24 32Q-13 19 0 0Z"
          />
          <path
            fill="var(--tree-light)"
            d="M0 0Q-13 19-24 32Q-17 32-12 30Q-19 53-33 64Q-23 65-17 62Q-26 87-43 96Q-33 97-23 95Q-32 118-51 129Q-33 132 0 132Z"
          />
          {season === 'winter' && (
            <path
              d="M0 0Q13 19 24 32L13 30Q6 39-6 31L-24 32Z M-16 41Q0 50 16 41L27 58 15 54Q3 62-4 56L-27 58Z M-22 75Q-11 81 1 74Q11 80 22 75L34 91Q17 85 4 92Q-7 86-16 90L-35 90Z"
              fill="var(--snow)"
              opacity=".95"
            />
          )}
        </g>
        <g id="cloud">
          <path
            fill="var(--cloud)"
            d="M0 83Q0 69 20 64Q25 33 59 35Q77 -3 117 0Q161 1 171 38Q201 26 222 54Q258 57 258 82Q258 102 228 102H23Q1 102 0 83Z"
          />
          <path
            fill="var(--snow-side)"
            d="M5 79Q63 95 145 85Q203 79 257 86Q253 102 226 102H23Q-2 102 5 79Z"
          />
        </g>
        <g id="pennant">
          <path fill="#f1ebfa" d="M0 1C15-5 28 9 44 12C27 17 12 29 0 25Z" transform="scale(1 .78)" />
          <path d="M0 1V50" fill="none" stroke="#3c273d" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g id="flower">
          <circle r="6" fill="#f3d6e7" />
          <circle r="3.3" fill="#f7d36e" />
        </g>
        <path
          id="grass"
          d="M-9-20Q-4-13 0 1Q2-15 7-25"
          fill="none"
          stroke="var(--field-ink)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </defs>
      <g mask="url(#fade)">
        <Sky season={season} period={period} />
        <g style={{ filter: 'var(--terrain-filter)' }}>
          {/* Distant range, snow and foothills */}
          <path
            fill="var(--ridge-light)"
            d="M0 726 128 869 343 574 801 929 1040 603 1336 989 1542 424 1800 843 1952 614 2092 798 2305 510 2607 899 2865 595 3024 780V1080H0Z"
          />
          <path
            fill="var(--ridge-dark)"
            d="M0 726 128 869 0 915ZM343 574 801 929 427 915 389 736ZM1040 603 1264 898 1053 941 1078 832 1017 706ZM1952 614 2092 798 1982 948 1946 824 1979 733ZM2305 510 2607 899 2304 914 2343 741 2282 614ZM2865 595 3024 780V995L2901 955 2846 841 2892 714Z"
          />
          <path
            fill="var(--snow)"
            d="M976 688 1040 603 1105 689 1072 673 1054 700 1021 674 1021 704 1004 671ZM1895 698 1952 614 2016 699 1999 685 1989 712 1971 685 1935 715 1920 683ZM2797 678 2865 595 2935 677 2916 665 2905 692 2883 665 2844 696 2827 664Z"
          />
          <path
            fill="var(--snow-side)"
            d="M1040 603 1105 689 1072 673 1054 700 1021 674ZM1952 614 2016 699 1999 685 1989 712 1971 685ZM2865 595 2935 677 2916 665 2905 692 2883 665Z"
          />
          <path fill="var(--peak-light)" d="M967 1008 1124 817 1328 1054Z" />
          <path fill="var(--peak-mid)" d="M1124 817 1261 974 1183 1000 1146 908Z" />
          <path
            fill="var(--hill-light)"
            d="M0 875 142 760 487 1051 785 710 1057 1029 1950 1067 2217 779 2371 923 2628 660 2944 961 3024 893V1079H0Z"
          />
          <path
            fill="var(--hill-dark)"
            d="M142 760 487 1051 211 1005 165 851ZM785 710 1057 1029 796 1017 796 908 826 802ZM2217 779 2371 923 2332 1034 2216 1033 2259 871ZM2628 660 2944 961 2871 1022 2693 1025 2693 861 2650 751Z"
          />

          {/* Summit */}
          <path
            fill="var(--peak-deep)"
            d="M1520 531 1718 587 1757 564 1830 682 1898 760 2085 1014 1726 1072 1462 1056Z"
          />
          <path
            fill="var(--peak-dark)"
            d="M1542 424 1599 491 1657 529 1718 587 1757 564 1776 719 1831 892 1922 1054 1448 1106 1382 778Z"
          />
          <path
            fill="var(--peak-light)"
            d="M1169 1033 1204 944 1308 745 1357 699 1441 549 1486 509 1542 424 1558 581 1549 607 1637 709 1606 807 1718 927 1694 1063Z"
          />
          <path
            fill="var(--peak-mid)"
            d="M1264 1021 1301 894 1378 719 1434 563 1499 602 1454 709 1369 818 1416 935 1372 1037ZM1549 607 1637 709 1606 807 1718 927 1694 1063 1599 1061 1626 948 1527 821 1564 710Z"
          />
          <path
            fill="var(--snow)"
            d="M1423 583 1441 549 1486 509 1542 424 1599 491 1657 529 1676 547 1668 595 1638 560 1611 625 1588 564 1558 581 1549 607 1534 629 1507 571 1477 614 1454 564Z"
          />
          <path
            fill="var(--snow-side)"
            d="M1542 424 1599 491 1657 529 1676 547 1668 595 1638 560 1611 625 1588 564 1558 581 1580 529Z"
          />
          <path fill="var(--snow)" d="M1702 573 1718 587 1757 564 1780 602 1761 644 1741 602 1718 622Z" />
          <path d="M0 638H3024V1091H0Z" fill="url(#veil)" />

          <path
            fill="url(#field)"
            d="M0 1028 Q745 968 1336 1027 Q1670 1068 2103 1020 Q2577 984 3024 1012V1170H0Z"
          />
          <use href="#fir" transform="translate(932 909) scale(1)" />
          <use href="#fir" transform="translate(993 963) scale(0.74)" />
          <use href="#fir" transform="translate(1089 951) scale(0.67)" />
          <use href="#fir" transform="translate(1864 944) scale(0.74)" />
          <use href="#fir" transform="translate(1921 917) scale(1)" />
          <use href="#fir" transform="translate(2324 921) scale(0.89)" />
          <use href="#fir" transform="translate(2386 906) scale(1.09)" />
          <use href="#fir" transform="translate(2497 944) scale(0.78)" />
          <use href="#fir" transform="translate(3030 885) scale(1.16)" />
          {season !== 'winter' && <Grove season={season} />}
          <path fill="url(#ground)" d="M0 1122C695 1122 1018 1077 1650 1102 S2197 1049 3024 1059V1300H0Z" />
          <path fill="var(--path)" d="M1659 1155Q1788 1111 1979 1112T2443 1081Q2265 1140 1659 1155Z" />
          {season !== 'winter' && (
            <>
              <g>
                <use href="#grass" transform="translate(24 1166) scale(0.7)" />
                <use href="#grass" transform="translate(266 1175) scale(0.76)" />
                <use href="#grass" transform="translate(299 1206) scale(0.7)" />
                <use href="#grass" transform="translate(756 1210) scale(0.9)" />
                <use href="#grass" transform="translate(771 1196) scale(0.85)" />
                <use href="#grass" transform="translate(762 1185) scale(1)" />
                <use href="#grass" transform="translate(770 1171) scale(0.7)" />
                <use href="#grass" transform="translate(824 1205) scale(0.95)" />
                <use href="#grass" transform="translate(842 1188) scale(0.8)" />
                <use href="#grass" transform="translate(955 1183) scale(0.9)" />
                <use href="#grass" transform="translate(1068 1189) scale(0.59)" />
                <use href="#grass" transform="translate(1251 1216) scale(0.87)" />
                <use href="#grass" transform="translate(1518 1198) scale(0.84)" />
                <use href="#grass" transform="translate(1531 1197) scale(0.92)" />
                <use href="#grass" transform="translate(1616 1195) scale(0.9)" />
                <use href="#grass" transform="translate(1642 1199) scale(0.86)" />
                <use href="#grass" transform="translate(1806 1208) scale(0.94)" />
                <use href="#grass" transform="translate(1969 1171) scale(1.1)" />
                <use href="#grass" transform="translate(2101 1208) scale(0.7)" />
                <use href="#grass" transform="translate(2151 1210) scale(0.67)" />
                <use href="#grass" transform="translate(2498 1208) scale(0.61)" />
                <use href="#grass" transform="translate(2956 1170) scale(0.73)" />
                <use href="#grass" transform="translate(3000 1178) scale(0.8)" />
              </g>
              <g>
                <use href="#flower" transform="translate(1074 1168) scale(0.8)" />
                <use href="#flower" transform="translate(1144 1158) scale(0.68)" />
                <use href="#flower" transform="translate(1213 1172) scale(1)" />
                <use href="#flower" transform="translate(1186 1197) scale(1)" />
                <use href="#flower" transform="translate(1296 1163) scale(0.93)" />
                <use href="#flower" transform="translate(1492 1153) scale(1)" />
                <use href="#flower" transform="translate(1582 1180) scale(0.62)" />
                <use href="#flower" transform="translate(1611 1163) scale(0.76)" />
                <use href="#flower" transform="translate(1739 1197) scale(0.87)" />
                <use href="#flower" transform="translate(1842 1197) scale(0.68)" />
                <use href="#flower" transform="translate(1898 1212) scale(1)" />
                <use href="#flower" transform="translate(2007 1200) scale(1)" />
                <use href="#flower" transform="translate(2151 1162) scale(0.8)" />
                <use href="#flower" transform="translate(2217 1189) scale(0.83)" />
                <use href="#flower" transform="translate(2388 1183) scale(1)" />
                <use href="#flower" transform="translate(2527 1185) scale(0.52)" />
                <use href="#flower" transform="translate(2556 1180) scale(0.67)" />
                <use href="#flower" transform="translate(2927 1195) scale(0.87)" />
              </g>
            </>
          )}
          <use href="#fir" transform="translate(188 898) scale(2.53)" />
          <use href="#fir" transform="translate(65 986) scale(1.79)" />
          <use href="#fir" transform="translate(2627 1020) scale(1.8)" />
          <use href="#fir" transform="translate(2727 932) scale(2.25)" />
          <Cabin season={season} />
          <Meadow season={season} />
        </g>
        <Tent />
        <WeatherEffects season={season} period={period} />
      </g>
    </svg>
  );
});

function Route({ value }: { value: number }) {
  return (
    <svg className="mountains trail" viewBox="0 0 3024 1280" preserveAspectRatio="none" aria-hidden="true">
      {stones.map(({ x, y }, i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={5.9 - i * 0.027}
          fill={(i + 1) / 93 <= value ? 'var(--marker)' : '#fff'}
          opacity=".95"
        />
      ))}
      {[
        [1737, 971, 0.82, 1.05, 0.23],
        [1409, 818, 0.79, 1.09, 0.5],
        [1593, 657, 0.72, 1.05, 0.75],
        [1542, 365, 1.31, 1.37, 1],
      ].map(([x, y, sx, sy, threshold]) => (
        <g transform={'translate(' + x + ' ' + y + ') scale(' + sx + ' ' + sy + ')'} key={x}>
          <path
            className="flag-fabric"
            fill={value >= threshold ? 'var(--marker)' : '#fff9ff'}
            d="M0 1C15-5 28 9 44 12C27 17 12 29 0 25Z"
          />
          <path d="M0 1V50" fill="none" stroke="#42273b" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

type SceneProps = Weather & {
  percent: number;
  avatar: Avatar;
  book: boolean;
  photo?: Portrait;
  outfit: Season;
  motion: boolean;
  wardrobe: () => void;
};
export function Scene({
  season,
  period,
  percent,
  avatar,
  outfit,
  motion,
  wardrobe,
  book,
  photo,
}: SceneProps) {
  const img = usePicture(photo, season);
  const [progress, setProgress] = useState(percent / 100);
  const last = useRef(progress);
  useEffect(() => {
    const target = percent / 100,
      start = performance.now(),
      from = last.current;
    if (!motion || matchMedia('(prefers-reduced-motion: reduce)').matches || target === from) {
      last.current = target;
      setProgress(target);
      return;
    }
    const ms = 410 + Math.abs(target - from) * 1450;
    let frame = 0;
    function walk(time: number) {
      const k = Math.min(1, (time - start) / ms),
        v = from + (target - from) * (0.5 - 0.5 * Math.cos(k * Math.PI));
      last.current = k === 1 ? target : v;
      setProgress(last.current);
      if (k < 1) frame = requestAnimationFrame(walk);
    }
    frame = requestAnimationFrame(walk);
    return () => cancelAnimationFrame(frame);
  }, [percent, motion]);
  const phone = usePortrait();
  const portrait = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = portrait.current;
    if (!phone || !svg) return;
    // Keep the sun, moon and trail dots round on short phones too.
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (height) svg.style.setProperty('--round', String((width * 540) / (height * 390)));
    });
    resize.observe(svg);
    return () => resize.disconnect();
  }, [phone]);
  const mobile = phone ? portraitPoint(progress) : null;
  const { x, y } = mobile || point(progress);
  const atTop = progress === 1;
  return (
    <div className="world-frame">
      <div className="world">
        {phone ? (
          <svg
            ref={portrait}
            className="mountains portrait-art"
            viewBox="0 0 390 540"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {book ? (
              <Storybook season={season} period={period} phone uid="phone-story-" />
            ) : (
              <PortraitLandscape season={season} period={period} uid="phone-" />
            )}
            <PortraitTrail value={progress} />
          </svg>
        ) : (
          <>
            {book ? (
              <svg
                className="mountains"
                viewBox="0 0 3024 1280"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <Storybook season={season} period={period} phone={false} uid="story-" />
              </svg>
            ) : (
              <Landscape season={season} period={period} />
            )}
            <Route value={progress} />
          </>
        )}
        <button
          className={
            'walker' +
            (photo ? ' custom-walker' : '') +
            (phone && progress > 0.85 ? ' near-peak' : '') +
            (mobile?.left && !atTop ? ' faces-left' : '') +
            (atTop ? ' summit' : '') +
            (percent / 100 !== progress ? ' walking' : '')
          }
          style={
            {
              '--size': photo ? photo.size / 100 : undefined,
              left: (x / (phone ? 390 : 3024)) * 100 + '%',
              top: (y / (phone ? 540 : 1280)) * 100 + '%',
            } as CSSProperties
          }
          type="button"
          aria-label={t(
            '登山进度 ' + percent + '%，点击换装',
            'Climb progress ' + percent + '%. Change outfit',
          )}
          title={t('换装、上传角色和调整配色', 'Change character, outfit and colors')}
          onClick={wardrobe}
        >
          <span className="speech">
            {atTop ? t('登顶！', 'Summit!') : Math.round(progress * 100) + '%'}
          </span>
          {photo ? (
            <img
              alt=""
              draggable={false}
              className={photo.round ? 'round-pic' : ''}
              src={img || photo.image}
            />
          ) : (
            <Hiker avatar={avatar} season={outfit} celebrate={atTop} />
          )}
          {atTop && (
            <span className="burst">
              {enumerate(9).map((i) => (
                <i key={i} style={{ '--angle': i * 40 + 'deg' } as CSSProperties} />
              ))}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

export function Garden({ home }: { home: boolean }) {
  return (
    <div className={'garden' + (home ? ' garden-home' : '')} aria-hidden="true">
      <svg viewBox="0 0 1512 1070" preserveAspectRatio="xMidYMin slice">
        <defs>
          <g id="botanic">
            <path d="M0 0C65-41 193-10 235 130C163 138 38 91 0 0Z" fill="var(--leaf)" />
            <path d="M3 3 231 128" fill="none" stroke="#faf3df" strokeWidth="2.2" opacity=".72" />
          </g>
        </defs>
        <circle cx="1022" cy="72" r="112" fill="var(--berry)" opacity=".6" />
        <circle cx="1445" cy="292" r="75" fill="var(--bloom)" opacity=".87" />
        <circle cx="438" cy="653" r="92" fill="var(--bloom)" opacity=".7" />
        <circle cx="1337" cy="730" r="62" fill="var(--berry)" opacity=".76" />
        <use href="#botanic" transform="translate(26 158)" />
        <use href="#botanic" transform="translate(324 388) scale(.86 .73)" />
        <use href="#botanic" transform="translate(1017 559) scale(.98 .82)" />
        {home && (
          <>
            <circle cx="889" cy="173" r="104" fill="var(--berry)" opacity=".9" />
            <use href="#botanic" transform="translate(625 -90) rotate(63) scale(.94 .85)" />
            <use href="#botanic" transform="translate(1100 185) rotate(-72) scale(.93 .86)" />
          </>
        )}
      </svg>
    </div>
  );
}
