export const HAIR_STYLES = ['none', 'short', 'spiky', 'long', 'curly', 'bun', 'mohawk'] as const
export const HATS = ['none', 'tophat', 'cap', 'beanie', 'crown', 'party', 'wizard', 'cowboy'] as const
export const EYES = ['dots', 'big', 'happy', 'sleepy', 'wink', 'angry'] as const
export const MOUTHS = ['smile', 'grin', 'open', 'smirk', 'tongue', 'flat'] as const
export const FACE_EXTRAS = ['none', 'freckles', 'blush', 'mustache', 'beard'] as const
export const ACCESSORIES = ['none', 'glasses', 'sunglasses', 'bowtie', 'scarf'] as const
export const SHIRTS = ['tee', 'longsleeve', 'stripes', 'collared', 'hoodie'] as const
export const PANTS = ['pants', 'shorts', 'skirt', 'overalls'] as const

export type Jack = {
  name: string
  skin: string
  hairStyle: (typeof HAIR_STYLES)[number]
  hairColor: string
  hat: (typeof HATS)[number]
  hatColor: string
  eyes: (typeof EYES)[number]
  mouth: (typeof MOUTHS)[number]
  faceExtra: (typeof FACE_EXTRAS)[number]
  accessory: (typeof ACCESSORIES)[number]
  accessoryColor: string
  shirt: (typeof SHIRTS)[number]
  shirtColor: string
  pants: (typeof PANTS)[number]
  pantsColor: string
  shoesColor: string
  boxColor: string
}

export const SKIN_TONES = ['#ffdbc4', '#f2c49b', '#d9a066', '#b07a4f', '#8a5a3b', '#5c3a24', '#a8e6a1', '#b8c7ff']
export const HAIR_COLORS = ['#2b2233', '#5a3825', '#a0522d', '#e8b04a', '#f4e7c5', '#d94f30', '#ff6fb5', '#5aa9ff', '#9b9b9b']
export const COLORS = [
  '#e63946', '#ff8c42', '#ffbe0b', '#8ac926', '#2a9d8f', '#3a86ff', '#5e60ce', '#c77dff',
  '#ff6fb5', '#ffffff', '#9aa3ad', '#2b2233', '#6b4226', '#264653',
]

export const LABELS: Record<string, string> = {
  none: 'None', short: 'Short', spiky: 'Spiky', long: 'Long', curly: 'Curly', bun: 'Bun', mohawk: 'Mohawk',
  tophat: 'Top hat', cap: 'Cap', beanie: 'Beanie', crown: 'Crown', party: 'Party', wizard: 'Wizard', cowboy: 'Cowboy',
  dots: 'Dots', big: 'Big', happy: 'Happy', sleepy: 'Sleepy', wink: 'Wink', angry: 'Grumpy',
  smile: 'Smile', grin: 'Grin', open: 'Ooh', smirk: 'Smirk', tongue: 'Tongue', flat: 'Meh',
  freckles: 'Freckles', blush: 'Blush', mustache: 'Mustache', beard: 'Beard',
  glasses: 'Glasses', sunglasses: 'Shades', bowtie: 'Bow tie', scarf: 'Scarf',
  tee: 'T-shirt', longsleeve: 'Long sleeve', stripes: 'Stripes', collared: 'Collared', hoodie: 'Hoodie',
  pants: 'Pants', shorts: 'Shorts', skirt: 'Skirt', overalls: 'Overalls',
}

export const DEFAULT_JACK: Jack = {
  name: 'Jack',
  skin: '#f2c49b',
  hairStyle: 'spiky',
  hairColor: '#d94f30',
  hat: 'party',
  hatColor: '#3a86ff',
  eyes: 'big',
  mouth: 'grin',
  faceExtra: 'freckles',
  accessory: 'bowtie',
  accessoryColor: '#e63946',
  shirt: 'stripes',
  shirtColor: '#ffbe0b',
  pants: 'overalls',
  pantsColor: '#3a86ff',
  shoesColor: '#e63946',
  boxColor: '#e63946',
}

const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

const NAMES = ['Jack', 'Jill', 'Pip', 'Boing', 'Ziggy', 'Coil', 'Poppy', 'Sprocket', 'Bix', 'Twitch', 'Dot', 'Wally']

export function randomJack(): Jack {
  return {
    name: pick(NAMES),
    skin: pick(SKIN_TONES),
    hairStyle: pick(HAIR_STYLES),
    hairColor: pick(HAIR_COLORS),
    hat: pick(HATS),
    hatColor: pick(COLORS),
    eyes: pick(EYES),
    mouth: pick(MOUTHS),
    faceExtra: pick(FACE_EXTRAS),
    accessory: pick(ACCESSORIES),
    accessoryColor: pick(COLORS),
    shirt: pick(SHIRTS),
    shirtColor: pick(COLORS),
    pants: pick(PANTS),
    pantsColor: pick(COLORS),
    shoesColor: pick(COLORS),
    boxColor: pick(COLORS.filter((c) => c !== '#ffffff' && c !== '#2b2233')),
  }
}

const STORAGE_KEY = 'jack-in-the-box:jack'

export function loadJack(): Jack {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_JACK, ...JSON.parse(raw) }
  } catch {
    // ignore bad storage
  }
  return DEFAULT_JACK
}

export function saveJack(jack: Jack) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jack))
  } catch {
    // ignore
  }
}

/** Lighten (amt > 0) or darken (amt < 0) a hex color. */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16)
  const ch = (v: number) => {
    const out = amt < 0 ? v * (1 + amt) : v + (255 - v) * amt
    return Math.max(0, Math.min(255, Math.round(out)))
  }
  const r = ch((n >> 16) & 255)
  const g = ch((n >> 8) & 255)
  const b = ch(n & 255)
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')
}
