/**
 * Narasi suara untuk SD memakai Web Speech API bawaan browser (tanpa unduhan, tanpa layanan luar).
 * Kualitas suara Bahasa Indonesia tergantung perangkat; kalau tidak ada, tombol Dengar disembunyikan.
 */
export const suaraTersedia = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function bicara(teks: string) {
  if (!suaraTersedia) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(teks);
  u.lang = 'id-ID';
  u.rate = 0.95;
  const suaraId = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('id'));
  if (suaraId) u.voice = suaraId;
  window.speechSynthesis.speak(u);
}

export function diam() {
  if (suaraTersedia) window.speechSynthesis.cancel();
}
