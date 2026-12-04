import { useState } from 'react'
import {
  ACCESSORIES, COLORS, EYES, FACE_EXTRAS, HAIR_COLORS, HAIR_STYLES, HATS, LABELS, MOUTHS, PANTS, SHIRTS, SKIN_TONES,
  type Jack,
} from './jack'

type Props = { jack: Jack; onChange: (j: Jack) => void }
type Key = keyof Jack

const TABS = ['Head', 'Face', 'Outfit', 'Box'] as const

function Options<K extends Key>({
  label, field, options, jack, onChange,
}: {
  label: string
  field: K
  options: readonly string[]
  jack: Jack
  onChange: (j: Jack) => void
}) {
  return (
    <fieldset className="group">
      <legend>{label}</legend>
      <div className="chips">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className={jack[field] === o ? 'chip on' : 'chip'}
            aria-pressed={jack[field] === o}
            onClick={() => onChange({ ...jack, [field]: o })}
          >
            {LABELS[o] ?? o}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Swatches({
  label, field, colors, jack, onChange,
}: {
  label: string
  field: Key
  colors: string[]
  jack: Jack
  onChange: (j: Jack) => void
}) {
  return (
    <fieldset className="group">
      <legend>{label}</legend>
      <div className="swatches">
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            className={jack[field] === c ? 'swatch on' : 'swatch'}
            style={{ background: c }}
            aria-label={`${label} ${c}`}
            aria-pressed={jack[field] === c}
            onClick={() => onChange({ ...jack, [field]: c })}
          />
        ))}
      </div>
    </fieldset>
  )
}

export function Builder({ jack, onChange }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Head')
  const p = { jack, onChange }
  return (
    <div className="builder">
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'tab on' : 'tab'} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="panel">
        {tab === 'Head' && (
          <>
            <Options label="Hat" field="hat" options={HATS} {...p} />
            {jack.hat !== 'none' && jack.hat !== 'crown' && <Swatches label="Hat color" field="hatColor" colors={COLORS} {...p} />}
            <Options label="Hair" field="hairStyle" options={HAIR_STYLES} {...p} />
            <Swatches label="Hair color" field="hairColor" colors={HAIR_COLORS} {...p} />
          </>
        )}
        {tab === 'Face' && (
          <>
            <Swatches label="Skin" field="skin" colors={SKIN_TONES} {...p} />
            <Options label="Eyes" field="eyes" options={EYES} {...p} />
            <Options label="Mouth" field="mouth" options={MOUTHS} {...p} />
            <Options label="Extras" field="faceExtra" options={FACE_EXTRAS} {...p} />
          </>
        )}
        {tab === 'Outfit' && (
          <>
            <Options label="Shirt" field="shirt" options={SHIRTS} {...p} />
            <Swatches label="Shirt color" field="shirtColor" colors={COLORS} {...p} />
            <Options label="Bottoms" field="pants" options={PANTS} {...p} />
            <Swatches label="Bottoms color" field="pantsColor" colors={COLORS} {...p} />
            <Swatches label="Shoes" field="shoesColor" colors={COLORS} {...p} />
            <Options label="Accessory" field="accessory" options={ACCESSORIES} {...p} />
            {jack.accessory !== 'none' && jack.accessory !== 'sunglasses' && (
              <Swatches label="Accessory color" field="accessoryColor" colors={COLORS} {...p} />
            )}
          </>
        )}
        {tab === 'Box' && (
          <>
            <fieldset className="group">
              <legend>Name</legend>
              <input
                className="name"
                value={jack.name}
                maxLength={20}
                onChange={(e) => onChange({ ...jack, name: e.target.value })}
                placeholder="Jack"
              />
            </fieldset>
            <Swatches label="Box color" field="boxColor" colors={COLORS.filter((c) => c !== '#ffffff' && c !== '#2b2233')} {...p} />
          </>
        )}
      </div>
    </div>
  )
}
