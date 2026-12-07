/**
 * Isi awal "Lemari Rubi" (jendela ganti outfit). Juga dipakai sebagai `defaultValue`
 * field Payload, jadi tidak perlu langkah seed terpisah.
 * Kunci pilihan harus sama dengan OPTIONS di `components/pixel/rubi-outfit.ts`.
 */
const lines = (...t: string[]) => t.map((text) => ({ text }))
const opts = <K extends string>(o: Record<K, string>) =>
  Object.fromEntries(Object.entries(o).map(([k, label]) => [k, { label: label as string, enabled: true }])) as Record<K, { label: string; enabled: boolean }>

export const rubiSeed = {
  title: 'LEMARI RUBI',
  triggerLabel: 'Ganti outfit Rubi',
  hintLabel: 'GANTI GAYA!',
  heroLines: lines('Klik aku, yuk!', 'Mau ganti gayaku?'),
  closeLabel: 'TUTUP',
  randomLabel: 'ACAK',
  resetLabel: 'RESET',
  greeting: lines('Mau ganti gaya? Pilih outfit-ku!'),
  randomLines: lines('Wah, kejutan!', 'Gaya baru, semangat baru!'),
  resetLines: lines('Kembali ke gaya klasik!'),
  parts: {
    gem: {
      label: 'PERMATA',
      lines: lines('Kilau baru!', 'Permataku berkilau!'),
      options: opts({ ruby: 'RUBY', sapphire: 'SAFIR', emerald: 'ZAMRUD', amethyst: 'AMETIS', topaz: 'TOPAZ', diamond: 'BERLIAN' }),
    },
    mask: {
      label: 'TOPENG',
      lines: lines('Topeng ini pas sekali.'),
      options: opts({ blue: 'BIRU', black: 'HITAM', gold: 'EMAS', green: 'HIJAU', purple: 'UNGU' }),
    },
    cape: {
      label: 'JUBAH',
      lines: lines('Jubahku berkibar!'),
      options: opts({ blue: 'BIRU', crimson: 'MERAH TUA', green: 'HIJAU', purple: 'UNGU', black: 'HITAM', white: 'PUTIH' }),
    },
    weapon: {
      label: 'SENJATA',
      lines: lines('Siap bertualang!'),
      options: opts({ sword: 'PEDANG', staff: 'TONGKAT', hammer: 'PALU', shield: 'PERISAI', none: 'TANPA' }),
    },
    head: {
      label: 'KEPALA',
      lines: lines('Bagaimana penampilanku?'),
      options: opts({ plain: 'POLOS', crown: 'MAHKOTA', wizard: 'TOPI PENYIHIR', headband: 'IKAT KEPALA' }),
    },
    face: {
      label: 'WAJAH',
      lines: lines('Hmm, gaya ini keren.'),
      options: opts({ plain: 'POLOS', glasses: 'KACAMATA', scarf: 'SYAL' }),
    },
  },
}
