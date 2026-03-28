/**
 * Haptic + sound feedback — minimalist, elegant, like Apple Pay.
 * Audio is generated in JS (pure sine waves), cached to disk on first use.
 * Never throws — sound/haptics are non-critical UX enhancements.
 */
import * as Haptics from "expo-haptics";
import { createAudioPlayer } from "expo-audio";
import * as FileSystem from "expo-file-system";

const SAMPLE_RATE = 22050;

// --- WAV generation -----------------------------------------------------------

/**
 * Generates a sine wave WAV file as a base64 string.
 * Uses an exponential decay envelope so it sounds like a natural "ding".
 */
function makeSineWav(freq: number, durSec: number, vol = 0.55): string {
  const n = Math.floor(SAMPLE_RATE * durSec);
  const buf = new ArrayBuffer(44 + n * 2);
  const dv = new DataView(buf);
  const u8 = new Uint8Array(buf);

  const ws = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) u8[offset + i] = str.charCodeAt(i);
  };

  // RIFF / WAVE / fmt chunk
  ws(0, "RIFF");
  dv.setUint32(4, 36 + n * 2, true);
  ws(8, "WAVE");
  ws(12, "fmt ");
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true); // PCM
  dv.setUint16(22, 1, true); // mono
  dv.setUint32(24, SAMPLE_RATE, true);
  dv.setUint32(28, SAMPLE_RATE * 2, true);
  dv.setUint16(32, 2, true);
  dv.setUint16(34, 16, true);
  ws(36, "data");
  dv.setUint32(40, n * 2, true);

  const amp = 32767 * vol;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const fadeIn = Math.min(1, t / 0.004); // 4ms attack
    const fadeOut = Math.pow(1 - i / n, 1.8); // exponential decay
    const sample = Math.sin(2 * Math.PI * freq * t) * amp * fadeIn * fadeOut;
    dv.setInt16(44 + i * 2, Math.round(sample), true);
  }

  let bin = "";
  for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
  return btoa(bin);
}

// --- Tone cache + playback ----------------------------------------------------

const pathCache = new Map<string, string>();

async function getTonePath(
  key: string,
  freq: number,
  durSec: number,
): Promise<string> {
  if (pathCache.has(key)) return pathCache.get(key)!;

  const path = `${FileSystem.cacheDirectory}avishu_${key}.wav`;
  const info = await FileSystem.getInfoAsync(path);

  if (!info.exists) {
    const b64 = makeSineWav(freq, durSec);
    await FileSystem.writeAsStringAsync(path, b64, {
      encoding: FileSystem.EncodingType.Base64,
    });
  }

  pathCache.set(key, path);
  return path;
}

async function playTone(
  key: string,
  freq: number,
  durSec: number,
): Promise<void> {
  const uri = await getTonePath(key, freq, durSec);
  const player = createAudioPlayer({ uri });
  player.play();
  // Release after the tone duration + small buffer
  setTimeout(() => player.remove(), durSec * 1000 + 300);
}

// --- Public API ---------------------------------------------------------------

/**
 * Client checkout: Apple Pay-style descending double-ding (E6 → C6) +
 * success notification haptic.
 */
export function feedbackCheckout(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
    () => {},
  );

  (async () => {
    try {
      await playTone("ding_hi", 1318, 0.13); // E6 — high ding
      await new Promise<void>((r) => setTimeout(r, 75));
      await playTone("ding_lo", 1046, 0.2); // C6 — settling tone
    } catch {
      // non-critical
    }
  })();
}

/**
 * Franchisee new order: soft A5 ping + light impact haptic.
 */
export function feedbackNewOrder(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

  (async () => {
    try {
      await playTone("ping", 880, 0.22); // A5 — clean ping
    } catch {
      // non-critical
    }
  })();
}
