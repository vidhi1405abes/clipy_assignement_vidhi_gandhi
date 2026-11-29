/**
 * One form for the transcript language: a lowercase ISO 639-1 code ("en",
 * "zh"). Engines report it in different shapes: Whisper-style servers give
 * the English name ("english"), ElevenLabs gives ISO 639-3 ("eng"),
 * AssemblyAI may add a region ("en_us"), and Deepgram and Gemini already
 * give a two-letter code.
 */

/** Whisper's language names (what `verbose_json` returns) to ISO 639-1. */
const NAME_TO_CODE: Record<string, string> = {
  afrikaans: "af", albanian: "sq", amharic: "am", arabic: "ar", armenian: "hy", assamese: "as", azerbaijani: "az",
  bashkir: "ba", basque: "eu", belarusian: "be", bengali: "bn", bosnian: "bs", breton: "br", bulgarian: "bg",
  burmese: "my", catalan: "ca", chinese: "zh", croatian: "hr", czech: "cs", danish: "da", dutch: "nl", english: "en",
  estonian: "et", faroese: "fo", finnish: "fi", french: "fr", galician: "gl", georgian: "ka", german: "de", greek: "el",
  gujarati: "gu", haitian: "ht", hausa: "ha", hebrew: "he", hindi: "hi", hungarian: "hu", icelandic: "is",
  indonesian: "id", italian: "it", japanese: "ja", javanese: "jv", kannada: "kn", kazakh: "kk", khmer: "km",
  korean: "ko", lao: "lo", latin: "la", latvian: "lv", lingala: "ln", lithuanian: "lt", luxembourgish: "lb",
  macedonian: "mk", malagasy: "mg", malay: "ms", malayalam: "ml", maltese: "mt", maori: "mi", marathi: "mr",
  mongolian: "mn", nepali: "ne", norwegian: "no", nynorsk: "nn", occitan: "oc", pashto: "ps", persian: "fa",
  polish: "pl", portuguese: "pt", punjabi: "pa", romanian: "ro", russian: "ru", sanskrit: "sa", serbian: "sr",
  shona: "sn", sindhi: "sd", sinhala: "si", slovak: "sk", slovenian: "sl", somali: "so", spanish: "es", sundanese: "su",
  swahili: "sw", swedish: "sv", tagalog: "tl", tajik: "tg", tamil: "ta", tatar: "tt", telugu: "te", thai: "th",
  tibetan: "bo", turkish: "tr", turkmen: "tk", ukrainian: "uk", urdu: "ur", uzbek: "uz", vietnamese: "vi", welsh: "cy",
  yiddish: "yi", yoruba: "yo",
  // Names Whisper uses for a few languages, and common alternates.
  castilian: "es", flemish: "nl", "haitian creole": "ht", letzeburgesch: "lb", moldavian: "ro",
  moldovan: "ro", panjabi: "pa", pushto: "ps", sinhalese: "si", valencian: "ca", mandarin: "zh", cantonese: "zh",
};

/** ISO 639-2/3 codes (what ElevenLabs returns) to ISO 639-1. */
const ISO3_TO_CODE: Record<string, string> = {
  afr: "af", sqi: "sq", alb: "sq", amh: "am", ara: "ar", hye: "hy", arm: "hy", asm: "as", aze: "az", bak: "ba",
  eus: "eu", baq: "eu", bel: "be", ben: "bn", bos: "bs", bre: "br", bul: "bg", mya: "my", bur: "my", cat: "ca",
  zho: "zh", chi: "zh", cmn: "zh", yue: "zh", hrv: "hr", ces: "cs", cze: "cs", dan: "da", nld: "nl", dut: "nl",
  eng: "en", est: "et", fao: "fo", fin: "fi", fra: "fr", fre: "fr", glg: "gl", kat: "ka", geo: "ka", deu: "de",
  ger: "de", ell: "el", gre: "el", guj: "gu", hat: "ht", hau: "ha", heb: "he", hin: "hi", hun: "hu", isl: "is",
  ice: "is", ind: "id", ita: "it", jpn: "ja", jav: "jv", kan: "kn", kaz: "kk", khm: "km", kor: "ko", lao: "lo",
  lat: "la", lav: "lv", lin: "ln", lit: "lt", ltz: "lb", mkd: "mk", mac: "mk", mlg: "mg", msa: "ms", may: "ms",
  mal: "ml", mlt: "mt", mri: "mi", mao: "mi", mar: "mr", mon: "mn", nep: "ne", nor: "no", nno: "nn", oci: "oc",
  pus: "ps", fas: "fa", per: "fa", pol: "pl", por: "pt", pan: "pa", ron: "ro", rum: "ro", rus: "ru", san: "sa",
  srp: "sr", sna: "sn", snd: "sd", sin: "si", slk: "sk", slo: "sk", slv: "sl", som: "so", spa: "es", sun: "su",
  swa: "sw", swe: "sv", tgl: "tl", tgk: "tg", tam: "ta", tat: "tt", tel: "te", tha: "th", bod: "bo", tib: "bo",
  tur: "tr", tuk: "tk", ukr: "uk", urd: "ur", uzb: "uz", vie: "vi", cym: "cy", wel: "cy", yid: "yi", yor: "yo",
};

const TWO_LETTER = /^[a-z]{2}$/;
const KNOWN_CODES = new Set(Object.values(NAME_TO_CODE));

/**
 * The lowercase ISO 639-1 code for whatever an engine reported, or undefined
 * when it is empty, a placeholder ("unknown", "und") or not a language we can
 * map. Callers leave `language` out of the result in that case, rather than
 * pass on a value in another form.
 *
 * Accepts: "en", "EN", "en_us", "en-US", "eng", "english", "Chinese".
 */
export function normalizeLanguage(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const raw = value.trim().toLowerCase();
  if (!raw) return undefined;
  const named = NAME_TO_CODE[raw];
  if (named) return named;
  // Drop a region or script subtag: "en_us", "pt-BR", "zh-Hans".
  const base = raw.split(/[-_]/)[0];
  if (TWO_LETTER.test(base)) return KNOWN_CODES.has(base) ? base : undefined;
  return ISO3_TO_CODE[base];
}
