/**
 * Kartu paket (Level 3) → form konsultasi (Final): isi otomatis "Jenis proyek".
 * Event DOM sederhana karena kedua section adalah komponen terpisah di halaman yang sama.
 */
export const CONSULT_FORM_ID = 'konsultasi'
const PREFILL_EVENT = 'mp:consult-prefill'

export function prefillConsultation(projectType: string) {
  window.dispatchEvent(new CustomEvent<string>(PREFILL_EVENT, { detail: projectType }))
}

export function onConsultPrefill(handler: (projectType: string) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<string>).detail)
  window.addEventListener(PREFILL_EVENT, listener)
  return () => window.removeEventListener(PREFILL_EVENT, listener)
}
