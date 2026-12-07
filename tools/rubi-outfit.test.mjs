/**
 * Uji model outfit Rubi (murni, tanpa browser).
 *   npm test
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_OUTFIT,
  GEM_COLORS,
  MASK_COLORS,
  CAPE_COLORS,
  bootScript,
  layerCss,
  outfitAttrs,
  outfitVars,
  parseOutfit,
  randomOutfit,
} from '../src/components/pixel/rubi-outfit.ts'

const HEX = /^#[0-9a-f]{6}$/

test('default is the current Rubi', () => {
  assert.deepEqual(outfitVars(DEFAULT_OUTFIT), {
    '--rubi-gem': '#e8335f',
    '--rubi-gem-light': '#ff8fae',
    '--rubi-gem-dark': '#b5173f',
    '--rubi-gem-outline': '#4a0d22',
    '--rubi-blush': '#ffb3c7',
    '--rubi-mask': '#2b59c3',
    '--rubi-cape': '#2b59c3',
    '--rubi-cape-dark': '#1d3d8f',
  })
  assert.deepEqual(outfitAttrs(DEFAULT_OUTFIT), {
    'data-rubi-weapon': 'sword',
    'data-rubi-head': 'plain',
    'data-rubi-face': 'plain',
  })
})

test('parseOutfit rejects junk', () => {
  assert.deepEqual(parseOutfit(null), DEFAULT_OUTFIT)
  assert.deepEqual(parseOutfit('x'), DEFAULT_OUTFIT)
  assert.deepEqual(parseOutfit({ gem: 'lava', weapon: 3 }), DEFAULT_OUTFIT)
  const o = parseOutfit({ gem: 'emerald', cape: 'nope' })
  assert.equal(o.gem, 'emerald')
  assert.equal(o.cape, 'blue')
})

test('parseOutfit drops disabled', () => {
  assert.equal(parseOutfit({ head: 'crown' }, { head: ['plain', 'wizard'] }).head, 'plain')
  assert.equal(parseOutfit({ head: 'wizard' }, { head: ['plain', 'wizard'] }).head, 'wizard')
})

test('randomOutfit respects enabled', () => {
  for (let i = 0; i < 200; i++) {
    const o = randomOutfit(Math.random, { weapon: ['sword', 'staff'] })
    assert.ok(['sword', 'staff'].includes(o.weapon), o.weapon)
  }
  assert.deepEqual(randomOutfit(() => 0), DEFAULT_OUTFIT)
})

test('every color set is complete', () => {
  for (const [k, c] of Object.entries(GEM_COLORS)) {
    for (const n of ['base', 'light', 'dark', 'outline', 'blush']) assert.match(c[n], HEX, `${k}.${n}`)
  }
  for (const [k, c] of Object.entries(CAPE_COLORS)) {
    for (const n of ['base', 'dark']) assert.match(c[n], HEX, `${k}.${n}`)
  }
  for (const [k, c] of Object.entries(MASK_COLORS)) assert.match(c, HEX, k)
})

function fakeEnv(getItem) {
  const props = {}
  const attrs = {}
  const documentElement = {
    style: { setProperty: (k, v) => (props[k] = v) },
    setAttribute: (k, v) => (attrs[k] = v),
  }
  return { props, attrs, localStorage: { getItem }, document: { documentElement } }
}

test('boot applies stored outfit', () => {
  const env = fakeEnv((k) => (k === 'rubi-outfit-v1' ? JSON.stringify({ gem: 'sapphire', weapon: 'staff' }) : null))
  new Function('localStorage', 'document', bootScript())(env.localStorage, env.document)
  assert.equal(env.props['--rubi-gem'], GEM_COLORS.sapphire.base)
  assert.equal(env.attrs['data-rubi-weapon'], 'staff')
  assert.equal(env.attrs['data-rubi-head'], 'plain')
})

test('boot drops disabled options', () => {
  const env = fakeEnv(() => JSON.stringify({ weapon: 'staff' }))
  new Function('localStorage', 'document', bootScript({ weapon: ['sword', 'hammer'] }))(env.localStorage, env.document)
  assert.equal(env.attrs['data-rubi-weapon'], 'sword')
})

test('boot survives throwing storage', () => {
  const env = fakeEnv(() => {
    throw new Error('blocked')
  })
  assert.doesNotThrow(() => new Function('localStorage', 'document', bootScript())(env.localStorage, env.document))
  assert.deepEqual(env.attrs, {})
})

test('boot without stored outfit changes nothing', () => {
  const env = fakeEnv(() => null)
  new Function('localStorage', 'document', bootScript())(env.localStorage, env.document)
  assert.deepEqual(env.attrs, {})
  assert.deepEqual(env.props, {})
})

test('layerCss hides non-default by default', () => {
  const css = layerCss()
  assert.ok(css.includes('[data-rubi-layer^="weapon-"]{display:none}'))
  assert.ok(css.includes(':root:not([data-rubi-weapon]) [data-rubi-layer="weapon-sword"]{display:inline}'))
  assert.ok(css.includes(':root[data-rubi-head="crown"] [data-rubi-layer="head-crown"]{display:inline}'))
  assert.ok(!css.includes('head-plain'))
  assert.ok(!css.includes('weapon-none'))
})

// ---- Sprite (Task 2) --------------------------------------------------------
import { rubiSprite, rubiSpriteGlobal, RUBI } from '../src/components/pixel/sprites/rubi.ts'
import { GEAR } from '../src/components/pixel/sprites/rubi-gear.ts'

// Rubi sebelum fitur outfit (HEAD:src/components/pixel/sprites/rubi.ts), untuk memastikan default identik.
const OLD = (() => {
  const RUBY = '#e8335f', RUBY_DARK = '#b5173f', OUTLINE = '#4a0d22', LIGHT = '#ff8fae', BLUSH = '#ffb3c7'
  const GOLD = '#ffd23f', BLUE = '#2b59c3', BLUE_DARK = '#1d3d8f', STEEL = '#dfe6f0', STEEL_DARK = '#9aa6b8'
  const HILT = '#8d5a2b', INK = '#1b1f3b', WHITE = '#ffffff'
  return [
    [1, 6, 2, 2, BLUE], [0, 8, 3, 6, BLUE], [0, 14, 2, 2, BLUE], [1, 9, 1, 6, BLUE_DARK],
    [14, 0, 1, 1, STEEL], [14, 1, 1, 9, STEEL], [15, 1, 1, 9, STEEL_DARK],
    [13, 10, 3, 1, GOLD], [14, 11, 1, 2, HILT],
    [5, 3, 6, 1, OUTLINE],
    [4, 4, 1, 1, OUTLINE], [5, 4, 2, 1, LIGHT], [7, 4, 4, 1, RUBY], [11, 4, 1, 1, OUTLINE],
    [3, 5, 1, 1, OUTLINE], [4, 5, 2, 1, LIGHT], [6, 5, 6, 1, RUBY], [12, 5, 1, 1, OUTLINE],
    [2, 6, 1, 5, OUTLINE], [13, 6, 1, 4, OUTLINE],
    [3, 6, 2, 1, LIGHT], [5, 6, 8, 1, RUBY],
    [3, 7, 10, 1, GOLD],
    [3, 8, 1, 1, LIGHT], [4, 8, 9, 1, RUBY],
    [1, 9, 2, 1, BLUE], [3, 9, 10, 2, BLUE],
    [5, 9, 1, 2, WHITE], [10, 9, 1, 2, WHITE], [5, 10, 1, 1, INK], [10, 10, 1, 1, INK],
    [3, 11, 1, 1, OUTLINE], [4, 11, 1, 1, BLUSH], [5, 11, 2, 1, RUBY], [7, 11, 2, 1, INK],
    [9, 11, 2, 1, RUBY], [11, 11, 1, 1, BLUSH], [12, 11, 1, 1, OUTLINE], [13, 11, 1, 1, RUBY],
    [4, 12, 1, 1, OUTLINE], [5, 12, 6, 1, RUBY_DARK], [7, 12, 2, 1, GOLD], [11, 12, 1, 1, OUTLINE],
    [5, 13, 1, 1, OUTLINE], [6, 13, 4, 1, RUBY_DARK], [10, 13, 1, 1, OUTLINE],
    [6, 14, 1, 1, OUTLINE], [7, 14, 2, 1, RUBY_DARK], [9, 14, 1, 1, OUTLINE],
    [5, 15, 2, 1, INK], [9, 15, 2, 1, INK],
    [4, 16, 3, 1, INK], [9, 16, 3, 1, INK],
  ]
})()

function paint(rects, w = 16, h = 17) {
  const g = Array.from({ length: h }, () => Array(w).fill(null))
  for (const [x, y, rw, rh, fill] of rects) for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) g[j][i] = fill
  return g
}
const flat = (s) => [...s.rects, ...(s.groups ?? []).flatMap((g) => g.rects)]

test('default sprite is pixel-identical to the old Rubi', () => {
  const s = rubiSprite(DEFAULT_OUTFIT)
  assert.equal(s.w, 16)
  assert.equal(s.h, 17)
  assert.deepEqual(paint(flat(s)), paint(OLD))
  assert.deepEqual(paint(flat(RUBI)), paint(OLD))
})

test('explicit mode has no css vars', () => {
  for (let i = 0; i < 20; i++) {
    const s = rubiSprite(randomOutfit(Math.random))
    for (const r of flat(s)) assert.ok(!String(r[4]).includes('var('), String(r[4]))
  }
})

test('explicit mode draws only the chosen gear', () => {
  const o = { ...DEFAULT_OUTFIT, weapon: 'none', head: 'crown' }
  const g = paint(flat(rubiSprite(o)))
  const sword = paint(GEAR.weapon.sword)
  // sel pedang yang tidak tertimpa apa pun harus kosong tanpa senjata
  assert.equal(g[0][14], null)
  assert.ok(sword[0][14])
  const crown = paint(GEAR.head.crown)
  for (let y = 0; y < 17; y++) for (let x = 0; x < 16; x++) if (crown[y][x]) assert.equal(g[y][x], crown[y][x])
})

test('global mode exposes every layer', () => {
  const s = rubiSpriteGlobal()
  assert.deepEqual(s.groups.map((g) => g.layer), [
    'weapon-sword', 'weapon-staff', 'weapon-hammer', 'weapon-shield',
    'head-crown', 'head-wizard', 'head-headband',
    'face-glasses', 'face-scarf',
  ])
  assert.ok(s.rects.some((r) => r[4] === 'var(--rubi-cape, #2b59c3)'))
  assert.ok(s.rects.some((r) => r[4] === 'var(--rubi-gem, #e8335f)'))
})

test('global mode with no attributes renders the default Rubi', () => {
  const s = rubiSpriteGlobal()
  const resolve = (f) => (String(f).startsWith('var(') ? String(f).replace(/^var\([^,]+,\s*(#[0-9a-f]+)\)$/, '$1') : f)
  const rects = [...s.rects, ...s.groups.filter((g) => g.layer === 'weapon-sword').flatMap((g) => g.rects)].map((r) => [r[0], r[1], r[2], r[3], resolve(r[4])])
  assert.deepEqual(paint(rects), paint(OLD))
})

test('gear stays inside the grid', () => {
  for (const [part, set] of Object.entries(GEAR)) {
    for (const [key, rects] of Object.entries(set)) {
      assert.ok(rects.length > 0, `${part}-${key} kosong`)
      for (const [x, y, w, h, fill] of rects) {
        assert.ok(x >= 0 && y >= 0 && x + w <= 16 && y + h <= 17, `${part}-${key} keluar grid`)
        assert.match(fill, HEX, `${part}-${key} warna`)
        if (part === 'head') assert.ok(y + h <= 6, `${part}-${key} terlalu rendah`)
      }
    }
  }
})

// ---- Seed CMS (Task 3) ------------------------------------------------------
import { rubiSeed } from '../src/seed/rubi.ts'
import { OPTIONS, PARTS } from '../src/components/pixel/rubi-outfit.ts'

test('seed covers every option', () => {
  for (const k of ['title', 'triggerLabel', 'closeLabel', 'randomLabel', 'resetLabel']) assert.ok(rubiSeed[k], k)
  for (const k of ['greeting', 'randomLines', 'resetLines']) assert.ok(rubiSeed[k].length >= 1 && rubiSeed[k].every((l) => l.text), k)
  for (const part of PARTS) {
    const p = rubiSeed.parts[part]
    assert.ok(p.label, `${part}.label`)
    assert.ok(p.lines.length >= 1 && p.lines.every((l) => l.text), `${part}.lines`)
    for (const key of OPTIONS[part]) {
      assert.ok(p.options[key]?.label, `${part}.${key}.label`)
      assert.equal(p.options[key].enabled, true, `${part}.${key}.enabled`)
    }
  }
  assert.equal(rubiSeed.title, 'LEMARI RUBI')
  assert.equal(rubiSeed.hintLabel, 'GANTI GAYA!')
  assert.deepEqual(rubiSeed.heroLines.map((l) => l.text), ['Klik aku, yuk!', 'Mau ganti gayaku?'])
  assert.equal(rubiSeed.parts.head.options.wizard.label, 'TOPI PENYIHIR')
})

// ---- Penanda "sudah pernah membuka lemari" ----------------------------------
import { SEEN_KEY } from '../src/components/pixel/rubi-outfit.ts'

test('boot marks the wardrobe as seen without a stored outfit', () => {
  const env = fakeEnv((k) => (k === SEEN_KEY ? '1' : null))
  new Function('localStorage', 'document', bootScript())(env.localStorage, env.document)
  assert.equal(env.attrs['data-rubi-seen'], '')
  assert.deepEqual(env.props, {})
})

test('boot leaves the hint visible for first-time visitors', () => {
  const env = fakeEnv(() => null)
  new Function('localStorage', 'document', bootScript())(env.localStorage, env.document)
  assert.equal(env.attrs['data-rubi-seen'], undefined)
})

test('layerCss hides the always-on hint once seen', () => {
  assert.ok(layerCss().includes(':root[data-rubi-seen] [data-rubi-hint="always"]{display:none}'))
})
