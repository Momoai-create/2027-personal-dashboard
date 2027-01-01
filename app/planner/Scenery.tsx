import { type Season, enumerate } from './dates';

// Use a deterministic set of seeds so a render never moves a tree or a star.
export const random = (n: number) => {
  const v = Math.sin(7143 * n + 104.8) * 7263.164;
  return v - Math.floor(v);
};
const ridgeTrees = [
  [932, 1018, 1.1],
  [1036, 1056, 0.7],
  [1867, 1028, 0.75],
  [2389, 1021, 0.94],
  [2547, 1016, 0.81],
  [157, 1047, 1.42],
  [2915, 1062, 1.57],
];
export function Grove({ season, trees = ridgeTrees }: { season: Season; trees?: number[][] }) {
  const spring = season === 'spring',
    autumn = season === 'autumn';
  const pair = spring
    ? ['#d886a7', '#f5b5ca', '#ffdee0']
    : autumn
      ? ['#ad4633', '#dc6435', '#f69c47']
      : ['#39735b', '#569650', '#90bc5d'];
  return (
    <g>
      {trees.map(([x, y, s], i) => {
        const [dark, mid, light] = autumn && i % 2 ? ['#c37731', '#f29d3e', '#ffca57'] : pair;
        return (
          <g key={x} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
            <ellipse rx="48" ry="6" fill="#423356" opacity=".14" />
            <path d="M-5 0 -3-85 -18-108 0-94 24-127 5-89 5 0Z" fill="#583548" />
            <path
              fill={dark}
              d="M-11-39C-43-30-87-65-58-97Q-64-125-36-133Q-15-184 26-148Q50-148 53-118Q93-87 60-55Q46-31 15-39Z"
            />
            <path
              fill={mid}
              d="M-5-47C-42-35-83-72-58-97Q-64-125-36-133Q-15-184 26-148Q50-148 53-118Q78-100 66-78Q50-67 40-82Q23-55 11-68Z"
            />
            <path
              fill={light}
              d="M-58-97Q-64-125-36-133Q-15-184 26-148Q49-147 51-124Q39-129 36-115Q19-119 14-108Q-18-123-27-97Q-43-105-58-87Z"
            />
            <path
              d="M1-33 0-70M0-49 -21-71M0-42 32-78M-11-60 -13-86"
              stroke="#674047"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {enumerate(14).map((n) => (
              <circle
                key={n}
                fill={n % 4 === 0 ? dark : light}
                cx={95 * random(n + 46 * i) - 48}
                cy={68 * random(n + 42 + 23 * i) - 130}
                r={random(n + 18) * 4 + 1.5}
                opacity=".76"
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}
// IDs in the main landscape and the share card must never collide.
export function CampLight({ uid = '' }: { uid?: string }) {
  return (
    <>
      <radialGradient id={uid + 'lamp'}>
        <stop stopColor="#ffe897" stopOpacity=".65" />
        <stop offset="1" stopColor="#ffdc65" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={uid + 'smoke'}>
        <stop stopColor="#fff5e8" stopOpacity=".42" />
        <stop offset="1" stopColor="#f8e7ca" stopOpacity="0" />
      </radialGradient>
    </>
  );
}
export function Cabin({ season, uid = '' }: { season: Season; uid?: string }) {
  return (
    <>
      {/* Cabin */}
      <ellipse cx="2144" cy="1091" rx="134" ry="10" fill="#374428" opacity=".52" />
      <path fill="#936153" d="M2033 1020 2079 963 2122 1017H2244V1086H2033Z" />
      <path fill="#a36e60" d="M2033 1020 2079 963 2122 1017V1086H2033Z" />
      <path fill="#321627" d="M2059 1086V1050a17.5 18 0 0 1 35 0V1086Z" />
      <circle cx="2086" cy="1066" r="2.5" fill="#f3d34b" />
      <circle cx="2077" cy="999" r="8" fill="#f4d55b" />
      <circle cx="2189" cy="1052" r="57" fill={'url(#' + uid + 'lamp)'} />
      <rect x="2169" y="1032" width="42" height="35" rx="3" fill="#f6d451" />
      <path stroke="#401f2d" strokeWidth="3.7" d="M2190 1032V1068M2169 1049H2211" />
      <rect x="2163" y="1066" width="54" height="6" rx="2" fill="#3a1724" />
      <path d="M2201 936H2223V973H2201Z" fill="#653b4d" />
      <rect x="2198" y="928" width="29" height="10" rx="1" fill="#d9cce5" />
      <path fill="#51263e" d="M2015 1021 2077 940H2215L2259 1018H2136L2122 1026 2079 964 2031 1026Z" />
      <path fill="#3c1a30" d="M2015 1021 2077 947 2136 1018 2122 1026 2079 964 2031 1026Z" />
      {season === 'winter' && (
        <>
          {' '}
          <path
            fill="#f4effe"
            d="M2019 1022Q2012 1021 2015 1015L2073 940H2215L2222 954C2202 961 2191 943 2169 955C2141 970 2142 935 2114 956L2088 959 2077 947Z"
          />
        </>
      )}
      <g className="smoke">
        {' '}
        <circle cx="2227" cy="885" r="15" fill={'url(#' + uid + 'smoke)'} />
        <circle cx="2242" cy="846" r="21" fill={'url(#' + uid + 'smoke)'} opacity=".5" />
      </g>
    </>
  );
}
export function Tent({ uid = '' }: { uid?: string }) {
  return (
    <>
      <path d="M1242 1151 1268 1144M1346 1144 1372 1151" fill="none" stroke="#372139" strokeWidth="2.4" />
      <path fill="#be759d" d="M1255 1147Q1271 1104 1309 1085Q1343 1099 1359 1147Z" />
      <path fill="#d78bb6" d="M1255 1147Q1271 1104 1309 1085L1304 1147Z" />
      <path
        fill="#f5d052"
        d="M1290 1147Q1294 1116 1309 1085L1304 1147ZM1309 1085Q1325 1109 1324 1147H1312Z"
      />
      <circle cx="1309" cy="1126" r="63" fill={'url(#' + uid + 'lamp)'} opacity=".43" />
    </>
  );
}
