// Which recorded clip, if any, may voice a call line. Pure: no browser APIs, so the tests import it.
// A recording says one exact sentence. A line that carries a value (a time, a day, minutes, a
// medicine) is never played from a recording, because the recording would say the wrong value.
// Allowed:
//   (a) lines with no placeholders:                 <lineId>.mp3
//   (b) askTaken, askAgain and unclear, per slot:   <lineId>.<slot>.mp3
//   (c) the intro, only for the recorded hospital:  intro.mp3
// Everything else (readback, readbackRx, progress, takeNow, postponeOk, goodbye and the neutral
// forms) is spoken by Sarvam or the browser voice.
export const SLOT_LINES = ['askTaken', 'askAgain', 'unclear'];
export const SLOTS = ['breakfast', 'lunch', 'dinner', 'night'];
export const INTRO_HOSPITAL = 'Sample City Hospital';

// policy = { plain: [lineIds with no placeholders], introHospital } as served by /api/config.
export function resolveClip(lineId, params = {}, clips = [], policy = {}) {
  if (!lineId || !Array.isArray(clips) || !clips.length) return null;
  const have = (file) => (clips.includes(file) ? file : null);
  const p = params || {};
  if (SLOT_LINES.includes(lineId)) return SLOTS.includes(p.slot) ? have(`${lineId}.${p.slot}.mp3`) : null;
  if (lineId === 'intro') return p.hospital && p.hospital === (policy.introHospital || INTRO_HOSPITAL) ? have('intro.mp3') : null;
  if ((policy.plain || []).includes(lineId)) return have(`${lineId}.mp3`);
  return null;
}

// The 28 files each public/audio/<lang>/ folder is expected to hold.
export function expectedClips(plain = []) {
  return [
    'intro.mp3',
    ...plain.map((id) => `${id}.mp3`),
    ...SLOT_LINES.flatMap((id) => SLOTS.map((s) => `${id}.${s}.mp3`)),
  ].sort();
}

// Which source voices a line, so a whole call keeps one voice. Recorded clips and synthetic voices
// are different speakers (the clips are a male voice, most browser voices are female), so mixing
// them per line made the voice switch mid-call. The choice depends only on what is available,
// never on the line:
//   Sarvam key set     -> Sarvam for every line
//   browser voice      -> the browser voice for every line (recorded clips are not mixed in)
//   neither            -> recorded clips where a line has one; every other line is shown as text
export function voiceSource({ sarvamKey = false, browserVoice = false, clipFile = null } = {}) {
  if (sarvamKey) return 'sarvam';
  if (browserVoice) return 'browser';
  return clipFile ? 'file' : 'text';
}
