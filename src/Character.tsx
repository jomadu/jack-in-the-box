import { useId } from 'react'
import { type Jack, shade } from './jack'

/**
 * The jack, drawn in a 200 x 314 box: hat tips at y≈0, soles at y=314.
 * Head is centred at (100, 95) with radius 48.
 */
export const CHAR_W = 200
export const CHAR_H = 314

const INK = '#2b2233'
const LIP = '#7a2531'

function Limb({ d, color, width }: { d: string; color: string; width: number }) {
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={width + 6} strokeLinecap="round" fill="none" />
      <path d={d} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" />
    </>
  )
}

function HairBack({ jack }: { jack: Jack }) {
  if (jack.hairStyle !== 'long') return null
  return (
    <path
      d="M50,95 Q48,40 100,40 Q152,40 150,95 L156,180 Q128,188 118,166 L82,166 Q72,188 44,180 Z"
      fill={jack.hairColor}
    />
  )
}

function HairFront({ jack }: { jack: Jack }) {
  const c = jack.hairColor
  switch (jack.hairStyle) {
    case 'short':
      return <path d="M52,98 Q48,40 100,40 Q152,40 148,98 Q142,72 100,66 Q58,72 52,98 Z" fill={c} />
    case 'spiky':
      return (
        <path
          d="M52,98 L46,62 L62,68 L62,36 L80,52 L90,24 L104,50 L118,24 L124,52 L142,36 L140,66 L156,60 L148,98 Q140,72 100,68 Q60,72 52,98 Z"
          fill={c}
        />
      )
    case 'long':
      return (
        <path
          d="M52,104 Q46,40 100,40 Q154,40 148,104 L140,104 Q138,74 114,64 Q100,80 72,74 Q62,86 60,104 Z"
          fill={c}
        />
      )
    case 'curly': {
      const curls = []
      for (let a = 190; a <= 350; a += 20) {
        const r = (a * Math.PI) / 180
        curls.push(<circle key={a} cx={100 + 46 * Math.cos(r)} cy={92 + 46 * Math.sin(r)} r={15} fill={c} />)
      }
      return <g>{curls}</g>
    }
    case 'bun':
      return (
        <g>
          <circle cx={100} cy={36} r={18} fill={c} />
          <path d="M52,98 Q48,42 100,42 Q152,42 148,98 Q142,72 100,66 Q58,72 52,98 Z" fill={c} />
        </g>
      )
    case 'mohawk':
      return (
        <path
          d="M88,70 L82,46 L94,50 L90,22 L102,34 L104,6 L112,32 L120,26 L116,50 L124,48 L112,70 Z"
          fill={c}
        />
      )
    default:
      return null
  }
}

function Hat({ jack }: { jack: Jack }) {
  const c = jack.hatColor
  const dark = shade(c, -0.25)
  switch (jack.hat) {
    case 'tophat':
      return (
        <g>
          <rect x={68} y={2} width={64} height={52} rx={4} fill={c} />
          <rect x={68} y={38} width={64} height={10} fill={c === '#e63946' ? '#2b2233' : '#e63946'} />
          <ellipse cx={100} cy={54} rx={60} ry={9} fill={dark} />
        </g>
      )
    case 'cap':
      return (
        <g>
          <path d="M100,64 L176,66 Q180,76 142,78 L100,76 Z" fill={dark} />
          <path d="M52,72 Q52,28 100,28 Q148,28 148,72 Z" fill={c} />
          <circle cx={100} cy={28} r={5} fill={dark} />
        </g>
      )
    case 'beanie':
      return (
        <g>
          <circle cx={100} cy={22} r={12} fill="#ffffff" />
          <path d="M52,78 Q52,26 100,26 Q148,26 148,78 Z" fill={c} />
          <path d="M76,34 L76,70 M100,28 L100,70 M124,34 L124,70" stroke={dark} strokeWidth={3} />
          <rect x={48} y={64} width={104} height={20} rx={8} fill={dark} />
        </g>
      )
    case 'crown':
      return (
        <g>
          <polygon points="58,66 56,20 78,42 100,10 122,42 144,20 142,66" fill="#ffbe0b" />
          <circle cx={100} cy={50} r={6} fill="#e63946" />
          <circle cx={74} cy={56} r={4} fill="#3a86ff" />
          <circle cx={126} cy={56} r={4} fill="#3a86ff" />
          <circle cx={56} cy={20} r={4} fill="#ffbe0b" />
          <circle cx={100} cy={10} r={4} fill="#ffbe0b" />
          <circle cx={144} cy={20} r={4} fill="#ffbe0b" />
        </g>
      )
    case 'party':
      return (
        <g>
          <polygon points="68,60 100,2 132,60" fill={c} />
          <path d="M80,40 L120,40 M74,52 L126,52 M88,24 L112,24" stroke="#ffffff" strokeWidth={4} />
          <circle cx={100} cy={4} r={8} fill="#ffbe0b" />
        </g>
      )
    case 'wizard':
      return (
        <g>
          <path d="M62,58 Q86,30 96,4 Q104,-6 122,8 Q112,10 112,22 Q122,40 140,58 Z" fill={c} />
          <path d="M88,30 l3,6 6,1 -4.5,4 1,6 -5.5,-3 -5.5,3 1,-6 -4.5,-4 6,-1z" fill="#ffbe0b" strokeWidth={1.5} />
          <circle cx={118} cy={44} r={3} fill="#ffbe0b" strokeWidth={1} />
          <ellipse cx={100} cy={60} rx={60} ry={9} fill={dark} />
        </g>
      )
    case 'cowboy':
      return (
        <g>
          <path d="M70,60 Q66,18 86,20 Q100,30 114,20 Q134,18 130,60 Z" fill={c} />
          <rect x={68} y={46} width={64} height={8} fill={dark} />
          <path d="M28,58 Q32,72 100,70 Q168,72 172,58 Q160,62 140,58 Q100,62 60,58 Q40,62 28,58 Z" fill={dark} />
        </g>
      )
    default:
      return null
  }
}

function Eyes({ jack }: { jack: Jack }) {
  const L = 82
  const R = 118
  const Y = 92
  switch (jack.eyes) {
    case 'big':
      return (
        <g>
          {[L, R].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={Y} rx={10} ry={12} fill="#fff" />
              <circle cx={x + 2} cy={Y + 2} r={5.5} fill={INK} stroke="none" />
              <circle cx={x + 4} cy={Y - 1} r={2} fill="#fff" stroke="none" />
            </g>
          ))}
        </g>
      )
    case 'happy':
      return (
        <path d={`M${L - 8},${Y + 3} Q${L},${Y - 8} ${L + 8},${Y + 3} M${R - 8},${Y + 3} Q${R},${Y - 8} ${R + 8},${Y + 3}`} fill="none" strokeWidth={4} strokeLinecap="round" />
      )
    case 'sleepy':
      return (
        <g>
          {[L, R].map((x) => (
            <g key={x}>
              <path d={`M${x - 9},${Y} A9,9 0 0 0 ${x + 9},${Y} Z`} fill="#fff" />
              <circle cx={x} cy={Y + 4} r={3.5} fill={INK} stroke="none" />
              <path d={`M${x - 10},${Y} L${x + 10},${Y}`} strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
        </g>
      )
    case 'wink':
      return (
        <g>
          <circle cx={L} cy={Y} r={5.5} fill={INK} stroke="none" />
          <path d={`M${R - 8},${Y} Q${R},${Y + 6} ${R + 8},${Y}`} fill="none" strokeWidth={4} strokeLinecap="round" />
        </g>
      )
    case 'angry':
      return (
        <g>
          <circle cx={L} cy={Y + 2} r={5} fill={INK} stroke="none" />
          <circle cx={R} cy={Y + 2} r={5} fill={INK} stroke="none" />
          <path d={`M${L - 10},${Y - 12} L${L + 8},${Y - 6} M${R + 10},${Y - 12} L${R - 8},${Y - 6}`} strokeWidth={5} strokeLinecap="round" />
        </g>
      )
    default:
      return (
        <g>
          <circle cx={L} cy={Y} r={5.5} fill={INK} stroke="none" />
          <circle cx={R} cy={Y} r={5.5} fill={INK} stroke="none" />
        </g>
      )
  }
}

function Mouth({ jack }: { jack: Jack }) {
  switch (jack.mouth) {
    case 'grin':
      return (
        <g>
          <path d="M80,114 Q100,140 120,114 Z" fill={LIP} />
          <path d="M83,116 L117,116 L114,121 L86,121 Z" fill="#fff" strokeWidth={0} />
          <path d="M80,114 Q100,140 120,114 Z" fill="none" />
        </g>
      )
    case 'open':
      return <ellipse cx={100} cy={122} rx={7} ry={9} fill={LIP} />
    case 'smirk':
      return <path d="M86,120 Q104,126 116,112" fill="none" strokeWidth={4} strokeLinecap="round" />
    case 'tongue':
      return (
        <g>
          <path d="M82,114 Q100,136 118,114 Z" fill={LIP} />
          <path d="M92,122 Q92,138 102,138 Q112,138 110,122 Z" fill="#ff7b9c" />
        </g>
      )
    case 'flat':
      return <path d="M88,120 L112,120" strokeWidth={4} strokeLinecap="round" />
    default:
      return <path d="M84,114 Q100,130 116,114" fill="none" strokeWidth={4} strokeLinecap="round" />
  }
}

function FaceExtra({ jack }: { jack: Jack }) {
  switch (jack.faceExtra) {
    case 'freckles':
      return (
        <g fill={shade(jack.skin, -0.35)} stroke="none">
          {[[70, 108], [76, 104], [74, 112], [130, 108], [124, 104], [126, 112]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={1.8} />
          ))}
        </g>
      )
    case 'blush':
      return (
        <g fill="#ff6f91" opacity={0.45} stroke="none">
          <ellipse cx={70} cy={110} rx={9} ry={5} />
          <ellipse cx={130} cy={110} rx={9} ry={5} />
        </g>
      )
    default:
      return null
  }
}

function FaceHair({ jack, kind }: { jack: Jack; kind: 'mustache' | 'beard' }) {
  if (jack.faceExtra !== kind) return null
  const c = jack.hairStyle === 'none' ? '#5a3825' : jack.hairColor
  if (jack.faceExtra === 'mustache')
    return <path d="M100,110 Q90,104 80,110 Q74,116 70,110 Q76,122 88,116 Q96,114 100,112 Q104,114 112,116 Q124,122 130,110 Q126,116 120,110 Q110,104 100,110 Z" fill={c} />
  if (jack.faceExtra === 'beard')
    return <path d="M54,104 Q58,150 100,152 Q142,150 146,104 Q138,124 120,126 Q100,140 80,126 Q62,124 54,104 Z" fill={c} />
  return null
}

function Accessory({ jack, where }: { jack: Jack; where: 'face' | 'neck' }) {
  const c = jack.accessoryColor
  if (where === 'face') {
    if (jack.accessory === 'glasses')
      return (
        <g fill="none" stroke={c === '#ffffff' ? INK : c} strokeWidth={3.5}>
          <circle cx={82} cy={92} r={14} fill="#ffffff" fillOpacity={0.15} />
          <circle cx={118} cy={92} r={14} fill="#ffffff" fillOpacity={0.15} />
          <path d="M96,90 Q100,86 104,90 M68,90 L54,86 M132,90 L146,86" />
        </g>
      )
    if (jack.accessory === 'sunglasses')
      return (
        <g>
          <path d="M66,84 L98,84 Q98,104 82,104 Q66,104 66,84 Z" fill={INK} />
          <path d="M102,84 L134,84 Q134,104 118,104 Q102,104 102,84 Z" fill={INK} />
          <path d="M98,86 L102,86 M66,86 L54,84 M134,86 L146,84" strokeWidth={3.5} />
          <path d="M72,88 L78,88" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
          <path d="M108,88 L114,88" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )
    return null
  }
  if (jack.accessory === 'bowtie')
    return (
      <g fill={c}>
        <path d="M100,156 L80,146 L80,168 Z" />
        <path d="M100,156 L120,146 L120,168 Z" />
        <circle cx={100} cy={156} r={5} />
      </g>
    )
  if (jack.accessory === 'scarf')
    return (
      <g fill={c}>
        <path d="M118,150 L130,200 L112,202 L106,154 Z" fill={shade(c, -0.15)} />
        <rect x={70} y={138} width={60} height={20} rx={10} />
      </g>
    )
  return null
}

function Shirt({ jack, clipId }: { jack: Jack; clipId: string }) {
  const c = jack.shirtColor
  const dark = shade(c, -0.2)
  const torso = 'M64,162 Q64,148 82,148 L118,148 Q136,148 136,162 L140,238 L60,238 Z'
  return (
    <g>
      {jack.shirt === 'hoodie' && <path d="M58,166 Q58,138 100,138 Q142,138 142,166 Q100,186 58,166 Z" fill={dark} />}
      <path d={torso} fill={c} />
      {jack.shirt === 'stripes' && (
        <g clipPath={`url(#${clipId})`} stroke="none" fill={c === '#ffffff' ? '#e63946' : '#ffffff'}>
          {[160, 180, 200, 220].map((y) => (
            <rect key={y} x={50} y={y} width={100} height={9} />
          ))}
        </g>
      )}
      {jack.shirt === 'stripes' && <path d={torso} fill="none" />}
      {jack.shirt === 'collared' && (
        <g>
          <path d="M100,158 L100,236" strokeWidth={2} />
          {[176, 196, 216].map((y) => (
            <circle key={y} cx={106} cy={y} r={2.5} fill={INK} stroke="none" />
          ))}
          <path d="M84,148 L100,160 L88,170 Z" fill="#fff" />
          <path d="M116,148 L100,160 L112,170 Z" fill="#fff" />
        </g>
      )}
      {jack.shirt === 'hoodie' && (
        <g>
          <path d="M92,160 L90,192 M108,160 L110,192" strokeWidth={2.5} />
          <circle cx={90} cy={194} r={3} fill="#fff" />
          <circle cx={110} cy={194} r={3} fill="#fff" />
          <path d="M74,206 L126,206 L130,230 L70,230 Z" fill={dark} />
        </g>
      )}
      {jack.shirt === 'tee' && <path d="M88,148 Q100,160 112,148" fill="none" strokeWidth={2.5} />}
    </g>
  )
}

function Legs({ jack }: { jack: Jack }) {
  const c = jack.pantsColor
  const dark = shade(c, -0.2)
  const skin = jack.skin
  const legL = 'M80,240 L80,296'
  const legR = 'M120,240 L120,296'
  return (
    <g>
      {(jack.pants === 'shorts' || jack.pants === 'skirt') && (
        <>
          <Limb d={legL} color={skin} width={16} />
          <Limb d={legR} color={skin} width={16} />
        </>
      )}
      {(jack.pants === 'pants' || jack.pants === 'overalls') && (
        <>
          <rect x={62} y={230} width={36} height={72} rx={6} fill={c} />
          <rect x={102} y={230} width={36} height={72} rx={6} fill={c} />
        </>
      )}
      {jack.pants === 'shorts' && (
        <>
          <rect x={62} y={230} width={36} height={36} rx={6} fill={c} />
          <rect x={102} y={230} width={36} height={36} rx={6} fill={c} />
        </>
      )}
      {jack.pants !== 'skirt' && <rect x={60} y={226} width={80} height={22} rx={4} fill={c} />}
      {jack.pants === 'skirt' && <path d="M64,226 L136,226 L152,276 Q100,286 48,276 Z" fill={c} />}
      {jack.pants === 'skirt' && <path d="M84,230 L76,280 M116,230 L124,280 M100,230 L100,282" stroke={dark} strokeWidth={2.5} />}
    </g>
  )
}

function Overalls({ jack }: { jack: Jack }) {
  if (jack.pants !== 'overalls') return null
  const c = jack.pantsColor
  return (
    <g>
      <path d="M68,150 L80,186 M132,150 L120,186" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M68,150 L80,186 M132,150 L120,186" stroke={c} strokeWidth={5} strokeLinecap="round" />
      <rect x={76} y={184} width={48} height={50} rx={5} fill={c} />
      <circle cx={84} cy={192} r={4} fill="#ffbe0b" />
      <circle cx={116} cy={192} r={4} fill="#ffbe0b" />
      <rect x={90} y={204} width={20} height={14} rx={3} fill={shade(c, -0.2)} />
    </g>
  )
}

function Arms({ jack }: { jack: Jack }) {
  const armL = 'M70,160 Q52,190 50,226'
  const armR = 'M130,160 Q148,190 150,226'
  const sleeveFull = jack.shirt === 'longsleeve' || jack.shirt === 'collared' || jack.shirt === 'hoodie'
  const sleeveL = sleeveFull ? armL : 'M70,160 Q62,172 59,186'
  const sleeveR = sleeveFull ? armR : 'M130,160 Q138,172 141,186'
  return (
    <g>
      <Limb d={armL} color={jack.skin} width={15} />
      <Limb d={armR} color={jack.skin} width={15} />
      <Limb d={sleeveL} color={jack.shirtColor} width={19} />
      <Limb d={sleeveR} color={jack.shirtColor} width={19} />
      <circle cx={50} cy={230} r={10} fill={jack.skin} />
      <circle cx={150} cy={230} r={10} fill={jack.skin} />
    </g>
  )
}

export function Character({ jack }: { jack: Jack }) {
  const clipId = useId().replace(/:/g, '')
  return (
    <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
      <defs>
        <clipPath id={clipId}>
          <path d="M64,162 Q64,148 82,148 L118,148 Q136,148 136,162 L140,238 L60,238 Z" />
        </clipPath>
      </defs>
      <HairBack jack={jack} />
      <Legs jack={jack} />
      {/* shoes */}
      <path d="M58,312 Q56,294 80,294 Q102,294 100,312 Z" fill={jack.shoesColor} />
      <path d="M100,312 Q98,294 120,294 Q144,294 142,312 Z" fill={jack.shoesColor} />
      <rect x={92} y={134} width={16} height={20} fill={jack.skin} />
      <Shirt jack={jack} clipId={clipId} />
      <Overalls jack={jack} />
      <Arms jack={jack} />
      {/* head */}
      <circle cx={52} cy={100} r={10} fill={jack.skin} />
      <circle cx={148} cy={100} r={10} fill={jack.skin} />
      <circle cx={100} cy={95} r={48} fill={jack.skin} />
      <FaceExtra jack={jack} />
      <FaceHair jack={jack} kind="beard" />
      <path d="M98,100 Q104,107 97,110" fill="none" strokeWidth={2.5} strokeLinecap="round" />
      <Eyes jack={jack} />
      <Mouth jack={jack} />
      <FaceHair jack={jack} kind="mustache" />
      <Accessory jack={jack} where="face" />
      <Accessory jack={jack} where="neck" />
      <HairFront jack={jack} />
      <Hat jack={jack} />
    </g>
  )
}
