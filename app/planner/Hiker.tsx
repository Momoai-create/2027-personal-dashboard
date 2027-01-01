import { t } from './locale';
import type { Avatar } from './schema';
import type { Season } from './dates';

const closet = {
  spring: {
    jacket: '#e97786',
    shade: '#b8446c',
    hat: '#efb7ac',
    trim: '#fff1db',
    pack: '#58786c',
    lid: '#a7bd78',
    pants: '#393357',
    ribbon: '#fdcd73',
  },
  summer: {
    jacket: '#fff2c7',
    shade: '#f6a53b',
    hat: '#f7ce79',
    trim: '#fff4d6',
    pack: '#ac5746',
    lid: '#fc8e52',
    pants: '#145262',
    ribbon: '#e46a3b',
  },
  autumn: {
    jacket: '#bb4a36',
    shade: '#803252',
    hat: '#f9b842',
    trim: '#ffe294',
    pack: '#49524c',
    lid: '#99a871',
    pants: '#3a324c',
    ribbon: '#f8b340',
  },
  winter: {
    jacket: '#ce4770',
    shade: '#932148',
    hat: '#554782',
    trim: '#ffebdd',
    pack: '#845442',
    lid: '#f2ac44',
    pants: '#2c284a',
    ribbon: '#ffc9cb',
  },
};
const menswear: typeof closet = {
  spring: {
    jacket: '#408573',
    shade: '#235e59',
    hat: '#25584e',
    trim: '#e0efc0',
    pack: '#a5563d',
    lid: '#f3b15d',
    pants: '#313757',
    ribbon: '#f0b145',
  },
  summer: {
    jacket: '#5eacd2',
    shade: '#347697',
    hat: '#f4c568',
    trim: '#fff1bb',
    pack: '#95462f',
    lid: '#ea9060',
    pants: '#29415a',
    ribbon: '#af5a31',
  },
  autumn: {
    jacket: '#c98042',
    shade: '#965142',
    hat: '#70404a',
    trim: '#fee5b9',
    pack: '#2d4b49',
    lid: '#7da599',
    pants: '#3c3650',
    ribbon: '#953c32',
  },
  winter: {
    jacket: '#5365ad',
    shade: '#313e80',
    hat: '#be5046',
    trim: '#f5eee0',
    pack: '#4f3151',
    lid: '#f4a052',
    pants: '#2d2a46',
    ribbon: '#f8bd5e',
  },
};
export const outfitNames = {
  male: {
    spring: t('松绿冲锋衣', 'Pine shell'),
    summer: t('海蓝短袖', 'Ocean blue tee'),
    autumn: t('焦糖夹克', 'Caramel jacket'),
    winter: t('靛蓝羽绒服', 'Indigo puffer'),
  },
  female: {
    spring: t('樱粉风衣', 'Cherry windbreaker'),
    summer: t('草帽短袖', 'Straw hat & tee'),
    autumn: t('枫红针织衫', 'Maple sweater'),
    winter: t('莓果羽绒服', 'Berry puffer'),
  },
};

type HikerProps = { avatar: Avatar; season: Season; celebrate?: boolean };
export function Hiker(props: HikerProps) {
  return (
    <svg
      className="hiker"
      data-avatar={props.avatar}
      data-outfit={props.season}
      viewBox="-65 -184 132 194"
      aria-hidden="true"
    >
      <HikerArtwork {...props} />
    </svg>
  );
}

export function HikerArtwork({ avatar, season, celebrate = false }: HikerProps) {
  const boy = avatar === 'male';
  const { jacket, shade, hat, trim, pack, lid, pants, ribbon } = (boy ? menswear : closet)[season];
  const winter = season === 'winter',
    summer = season === 'summer',
    autumn = season === 'autumn';
  return (
    <>
      <ellipse cy="0" rx="34" ry="5.6" fill="#201b39" opacity=".28" />
      {/* Back arm with glove */}
      <path
        d="M8-95 28-75 41-88"
        stroke={shade}
        strokeWidth="12"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={celebrate ? 'rotate(-75 9 -96)' : undefined}
      />
      {!boy && (
        <>
          <path
            fill="#372132"
            d="M-16-133C-46-148-46-122-46-107Q-47-90-60-92Q-40-70-29-90C-18-105-34-117-12-124Z"
          />
          <path fill="#65364a" d="M-25-132Q-43-136-40-110Q-37-93-51-91Q-34-86-35-107Q-37-128-25-132" />
          <path fill={ribbon} d="M-29-132Q-43-144-42-131Q-42-125-34-125Q-46-113-32-116L-26-126Z" />
        </>
      )}
      <g className="stride">
        <path
          d="M-11-55 -18-13"
          fill="none"
          stroke={summer ? '#d98b69' : pants}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path d="M-25-19h14l1 9h-16Z" fill={trim} />
        <path d="M-26-15H-10L-6-9Q6-6 0-1H-27Z" fill="#693c3b" />
        <path d="M-26-2H1" stroke="#2b2133" strokeWidth="4" strokeLinecap="round" />
        <path d="M-18-11H-9M-16-8H-7" stroke={lid} strokeWidth="2" />
      </g>
      <path d="M-20-65H16L18-38 -5-38 -5-34 -25-36Z" fill={pants} />
      <path
        d="M6-53 14-13"
        fill="none"
        stroke={summer ? '#f4ac80' : pants}
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path
        d="M-20-40Q-9-42-2-39L-3-53 15-52 20-35 0-31 -2-37 -4-31 -23-33Z"
        fill={summer && !boy ? '#276372' : pants}
      />
      <path d="M5-20H21L23-10H6Z" fill={trim} />
      <path d="M6-15H22L27-9Q40-6 33-1H6Z" fill="#87463d" />
      <path d="M6-2H34" stroke="#332135" strokeWidth="4" strokeLinecap="round" />
      <path d="M13-11H22M16-8H25" stroke={lid} strokeWidth="2" />
      {/* Day pack */}
      <rect x="-45" y="-102" width="34" height="56" rx="10" fill={pack} />
      <rect x="-47" y="-103" width="33" height="15" rx="7" fill={lid} />
      <path d="M-41-80H-25V-56H-41Q-46-56-46-62V-74Q-46-80-41-80" fill="#fff4d5" opacity=".32" />
      <path d="M-40-71H-26" stroke="#583d43" strokeWidth="2" />
      <path d="M-36-96H-25" stroke={trim} strokeWidth="3" strokeLinecap="round" />
      {/* Jacket, scarf and walking stick */}
      <path d="M-16-105Q-3-115 12-105Q24-97 17-73L22-48Q8-39-24-46L-21-76Q-28-94-16-105" fill={jacket} />
      <path d="M-20-100Q-9-96-11-81L-14-61 18-64 22-48Q6-39-24-46L-21-76Z" fill={shade} />
      <path d="M10-99 11-60 17-48" stroke={trim} strokeWidth="2.6" fill="none" />
      {boy && (
        <>
          <path fill={jacket} d="M-21-98Q-4-108 17-96L22-48H-22Z" />
          <path fill={shade} d="M-21-98L-15-90V-56H21V-48H-22Z" />
          <path d="M-2-99 1-49" stroke={trim} strokeWidth="2.5" />
          {summer ? (
            <path d="M-16-70H20M-16-63H20" stroke={trim} strokeWidth="2.5" />
          ) : (
            <path d="M12-70l7 10M-9-70l-7 10" stroke={shade} strokeWidth="4" strokeLinecap="round" />
          )}
        </>
      )}
      {winter && (
        <path
          d="M-18-80Q0-76 18-82M-19-66Q3-62 17-68M-21-54Q-5-50 18-56"
          stroke={shade}
          strokeWidth="2.5"
          fill="none"
        />
      )}
      {autumn && !boy && (
        <path d="M-20-88-14-84-7-90 0-84 7-90 14-84 20-90" stroke="#ffcc94" strokeWidth="3" fill="none" />
      )}
      {!boy && season === 'spring' && <path d="M-16-70 16-69 28-36Q-4-25-34-37Z" fill={jacket} />}
      <path d="M-21-100Q-10-107-4-87L-14-62" stroke={pack} strokeWidth="6" fill="none" />
      {!summer && (
        <g>
          {boy ? (
            <path fill={ribbon} d="M-17-103l15 2-4 23-13-4Z" />
          ) : (
            <path fill={ribbon} d="M4-104Q-16-115-32-102Q-49-92-59-102L-56-88Q-38-80-26-94Z" />
          )}
          <rect x="-20" y="-108" width="42" height="13" rx="6" fill={ribbon} />
        </g>
      )}
      <g transform={celebrate ? 'rotate(-92 -6 -89)' : undefined}>
        {!celebrate && <path d="M29-88 45-2" stroke="#583236" strokeWidth="4" strokeLinecap="round" />}
        <path
          d={celebrate ? 'M-6-88 10-73 33-75' : 'M-6-88 13-70 31-78'}
          stroke={summer ? '#ffba8f' : jacket}
          strokeWidth={winter ? 17 : 14}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M-6-88 4-78" stroke={summer ? shade : jacket} strokeWidth="18" strokeLinecap="round" />
        <path d="M24-73 21-80" stroke={trim} strokeWidth="5" strokeLinecap="round" />
        <circle cx="33" cy="-78" r="7" fill={winter ? '#694064' : '#f8b688'} />
      </g>
      {/* Face */}
      <path fill="#ea9d7a" d="M-5-118H9V-104H-5Z" />
      <path d="M-23-112Q-43-142-12-155C13-165 36-145 25-118L17-110Z" fill="#352133" />
      <path
        fill="#ffcb9e"
        d="M-18-131Q-17-150 21-144Q25-138 25-126Q33-121 25-119Q22-104 5-106Q-15-108-18-131"
      />
      <path
        fill="#352133"
        d={
          boy
            ? 'M-20-114-30-121-26-123-34-135-27-134-33-145-23-143Q-7-161 19-151L28-135 16-140 17-134 7-141-2-133-3-138-10-131-10-122-19-120Z'
            : 'M-20-118Q-28-143-14-148Q10-161 25-144L23-134Q17-136 12-144Q6-133-6-133L-3-139Q-11-136-14-122L-12-112-19-113Z'
        }
      />
      <circle cx="-13" cy="-122" r="5.5" fill="#ffbf8b" />
      {boy ? (
        <path d="M10-134q6-2 10 1" stroke="#38223a" strokeLinecap="round" strokeWidth="2.7" fill="none" />
      ) : (
        <circle cx="-13" cy="-116" r="2.7" fill="#ffea8f" />
      )}
      <ellipse cx="2" cy="-118.5" rx="6.2" ry="3.5" fill="#ee907b" />
      {celebrate ? (
        <path d="M10-125q3-6 7 0" stroke="#372538" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      ) : (
        <ellipse cx="13.7" cy="-126.2" rx="2.8" ry="3.9" fill="#2c1a2c" />
      )}
      <path d="M12-116Q15-112 19-116" stroke="#8e383d" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      {boy && season === 'spring' ? (
        <g>
          <path
            fill="#352133"
            d="M-27-141-34-155-21-152-26-165-9-158-4-168 7-157 20-161 21-155 31-152 25-142Z"
          />
          <path
            d="M-19-148Q-6-156 4-151M5-146Q14-151 21-149"
            stroke="#734437"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ) : boy && summer ? (
        <g>
          <path d="M-30-140Q-24-168 1-165Q20-165 25-143Z" fill={hat} />
          <path d="M-27-143Q-2-148 36-143L44-138Q21-141-27-136Z" fill={shade} />
          <path d="M-2-146Q-4-156 8-163" fill="none" stroke={trim} strokeWidth="3" />
        </g>
      ) : winter ? (
        <g>
          <path d="M-30-139Q-29-167-3-168Q18-169 28-144Z" fill={hat} />
          <path
            d="M-18-143Q-20-160-7-165M-4-143Q-6-159-2-165M14-143Q11-161 4-165"
            fill="none"
            stroke={boy ? '#ef8c6f' : '#8277ae'}
            strokeWidth="3"
          />
          <path stroke={trim} strokeWidth="12" d="M-30-137Q-9-146 27-141" strokeLinecap="round" fill="none" />
          {!boy && <circle cx="-5" cy="-173" r="9.4" fill={trim} />}
        </g>
      ) : summer ? (
        <g>
          <path d="M-25-143Q-24-166-1-166Q21-166 23-144" fill={hat} />
          <path d="M-27-148Q-5-153 25-149V-140H-27Z" fill={ribbon} />
          <ellipse cy="-141" rx="44" ry="6.3" fill={hat} transform="rotate(-4 0 -141)" />
        </g>
      ) : autumn ? (
        <g>
          <path d="M-29-138Q-24-159-5-159Q22-159 26-142Z" fill={hat} />
          <path d="M-28-140Q-10-141 39-144" stroke={trim} strokeWidth="7" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path d="M-31-137C-46-149-24-164-6-162C8-165 35-151 26-143Q1-149-31-137" fill={hat} />
          <path
            d="M-8-160l-3-5M-28-141Q-3-148 26-143"
            stroke={shade}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="-21" cy="-146" r="5" fill="#ffedcb" />
        </g>
      )}
    </>
  );
}
