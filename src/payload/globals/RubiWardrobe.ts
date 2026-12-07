import type { ArrayField, Field, GlobalConfig, Tab } from 'payload'
import { text } from '../fields'
import { revalidateGlobal } from '../hooks/revalidate'
import { rubiSeed } from '../../seed/rubi'
import { OPTIONS, PARTS, type PartKey } from '../../components/pixel/rubi-outfit'

const PART_TAB: Record<PartKey, string> = {
  gem: 'Permata',
  mask: 'Topeng',
  cape: 'Jubah',
  weapon: 'Senjata',
  head: 'Kepala',
  face: 'Wajah',
}

function linesField(name: string, label: string, defaultValue: { text: string }[], description: string): ArrayField {
  return {
    name,
    label,
    type: 'array',
    minRows: 1,
    defaultValue,
    labels: { singular: 'Kalimat', plural: 'Kalimat' },
    admin: { description, initCollapsed: false },
    fields: [text('text', 'Kalimat')],
  }
}

function partTab(part: PartKey): Tab {
  const seed = rubiSeed.parts[part]
  const keys = OPTIONS[part] as readonly string[]
  const options = seed.options as Record<string, { label: string; enabled: boolean }>
  const optionFields: Field[] = keys.map((key, i) => ({
    name: key,
    type: 'group',
    label: false,
    fields: [
      {
        type: 'row',
        fields: [
          text('label', i === 0 ? `Nama pilihan "${key}" (default)` : `Nama pilihan "${key}"`, {
            defaultValue: options[key].label,
            admin: { width: '70%' },
          }),
          {
            name: 'enabled',
            label: 'Tampilkan',
            type: 'checkbox',
            defaultValue: true,
            // Pilihan default (Rubi asli) selalu ada.
            admin: { width: '30%', readOnly: i === 0, style: { alignSelf: 'flex-end' } },
          },
        ],
      },
    ],
  }))
  return {
    label: PART_TAB[part],
    fields: [
      {
        name: part,
        type: 'group',
        label: false,
        fields: [
          text('label', 'Judul bagian', { defaultValue: seed.label }),
          linesField('lines', 'Kalimat Rubi saat bagian ini diganti', seed.lines, 'Dipilih acak setiap kali pengunjung mengganti pilihan di bagian ini.'),
          { name: 'options', type: 'group', label: 'Pilihan', fields: optionFields },
        ],
      },
    ],
  }
}

/** Teks jendela "ganti outfit" yang muncul saat Rubi diklik. Bentuk & warna pilihan ada di kode. */
export const RubiWardrobe: GlobalConfig = {
  slug: 'rubi-wardrobe',
  label: 'Lemari Rubi',
  admin: { group: 'Konten', description: 'Jendela ganti outfit yang terbuka saat pengunjung mengklik Rubi.' },
  access: { read: () => true },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Umum',
          fields: [
            { type: 'row', fields: [text('title', 'Judul jendela', { defaultValue: rubiSeed.title, admin: { width: '50%' } }), text('triggerLabel', 'Label tombol Rubi (pembaca layar)', { defaultValue: rubiSeed.triggerLabel, admin: { width: '50%' } })] },
            text('hintLabel', 'Label petunjuk di atas Rubi', {
              defaultValue: rubiSeed.hintLabel,
              admin: { description: 'Tampil di atas Rubi (selain Hero) saat disorot mouse atau difokus keyboard. Pendek saja, mis. GANTI GAYA!' },
            }),
            linesField(
              'heroLines',
              'Kalimat bergantian di balon Rubi Hero',
              rubiSeed.heroLines,
              'Diketik bergantian setiap ±3,5 detik setelah kalimat balon Hero (Beranda → Hero → Balon Rubi). Ajak pengunjung mengklik Rubi.',
            ),
            {
              type: 'row',
              fields: [
                text('randomLabel', 'Tombol acak', { defaultValue: rubiSeed.randomLabel, admin: { width: '33%' } }),
                text('resetLabel', 'Tombol reset', { defaultValue: rubiSeed.resetLabel, admin: { width: '33%' } }),
                text('closeLabel', 'Tombol tutup', { defaultValue: rubiSeed.closeLabel, admin: { width: '34%' } }),
              ],
            },
            linesField('greeting', 'Sapaan saat jendela dibuka', rubiSeed.greeting, 'Dipilih acak.'),
            linesField('randomLines', 'Kalimat setelah tombol acak', rubiSeed.randomLines, 'Dipilih acak.'),
            linesField('resetLines', 'Kalimat setelah tombol reset', rubiSeed.resetLines, 'Dipilih acak.'),
          ],
        },
        {
          label: 'Pilihan',
          fields: [{ name: 'parts', type: 'group', label: false, fields: [{ type: 'tabs', tabs: PARTS.map(partTab) }] }],
        },
      ],
    },
  ],
}
