// A recorded clip can extend a caption. Instant text only affects its reveal.
export function lineSeconds(text, voiceSeconds = 0) {
  const words = String(text || '').trim().match(/\S+/g);
  const voice = Number.isFinite(voiceSeconds) ? Math.max(0,voiceSeconds) : 0;
  if (!words) return voice;
  const pauses = (String(text).match(/[…—]|[.!?]+\s/g) || []).length;
  return Math.max(1.2,words.length*60/170 + pauses*.16,voice);
}
