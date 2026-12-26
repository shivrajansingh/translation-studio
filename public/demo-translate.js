import { DEMO_LANGUAGES, DEMO_PHRASES, DEMO_GLOSSARY } from './demo-data.js';

const NO_SPACE_LANGUAGES = new Set(['ja', 'zh']);
const APOSTROPHE_RE = /[\u2018\u2019\u02BC\u0060\u00B4]/g;
const EDGE_PUNCTUATION_RE = /^[\p{P}\p{S}\s]+|[\p{P}\p{S}\s]+$/gu;
const ALNUM_RE = /[\p{L}\p{N}]/u;
const ALNUM_GLOBAL_RE = /[\p{L}\p{N}]/gu;
const CJK_EDGE_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

export const DEMO_LANGUAGE_CODES = Object.keys(DEMO_LANGUAGES);

export function baseLanguageCode(code) {
    return String(code ?? '').trim().toLowerCase().split(/[-_]/)[0];
}

export function listDemoLanguages() {
    return DEMO_LANGUAGE_CODES.map((code) => DEMO_LANGUAGES[code]).join(', ');
}

export function getDemoLanguageName(code) {
    return DEMO_LANGUAGES[baseLanguageCode(code)] || null;
}

export function getExamplePhrases() {
    return DEMO_PHRASES.filter((phrase) => phrase.example).map((phrase) => phrase.translations.en);
}

export function getDemoCoverage() {
    return {
        languages: DEMO_LANGUAGE_CODES.slice(),
        phraseCount: DEMO_PHRASES.length,
        glossaryCount: DEMO_GLOSSARY.length
    };
}

function normalizeApostrophes(value) {
    return value.replace(APOSTROPHE_RE, "'");
}

function normalizePhrase(value) {
    const normalized = normalizeApostrophes(String(value).trim().toLowerCase().replace(/\s+/g, ' '));
    return normalized.replace(EDGE_PUNCTUATION_RE, '');
}

function findPhraseByTranslation(text, lang) {
    const target = normalizePhrase(text);
    if (!target) return null;
    return DEMO_PHRASES.find((phrase) => {
        const translation = phrase.translations[lang];
        return typeof translation === 'string' && normalizePhrase(translation) === target;
    }) || null;
}

const glossaryCache = new Map();

function getGlossaryIndex(sourceLang) {
    if (!glossaryCache.has(sourceLang)) {
        const entries = DEMO_GLOSSARY
            .filter((entry) => typeof entry[sourceLang] === 'string' && entry[sourceLang].trim() !== '')
            .map((entry) => {
                const key = normalizeApostrophes(entry[sourceLang].toLowerCase());
                const first = key[0];
                const last = key[key.length - 1];
                return {
                    entry,
                    key,
                    checkBoundary: ALNUM_RE.test(first) && ALNUM_RE.test(last)
                        && !CJK_EDGE_RE.test(first) && !CJK_EDGE_RE.test(last)
                };
            })
            .sort((a, b) => b.key.length - a.key.length);
        glossaryCache.set(sourceLang, entries);
    }
    return glossaryCache.get(sourceLang);
}

function glossaryTranslate(text, sourceLang, targetLang) {
    const entries = getGlossaryIndex(sourceLang).filter((item) => typeof item.entry[targetLang] === 'string');
    const working = normalizeApostrophes(text);
    const lowerWorking = working.toLowerCase();
    const noSpace = NO_SPACE_LANGUAGES.has(targetLang);
    const totalAlphaNum = (text.match(ALNUM_GLOBAL_RE) || []).length;
    let output = '';
    let translatedAlphaNum = 0;
    let matches = 0;
    let index = 0;

    const appendToken = (token) => {
        if (noSpace) {
            output += token;
            return;
        }
        if (output.length > 0 && !/[\s([{\-–—/]$/.test(output)) {
            output += ' ';
        }
        output += token;
    };

    while (index < working.length) {
        let matched = null;
        const candidate = lowerWorking.slice(index);
        for (const item of entries) {
            if (!candidate.startsWith(item.key)) continue;
            if (item.checkBoundary) {
                const before = index > 0 ? lowerWorking[index - 1] : '';
                const after = index + item.key.length < lowerWorking.length ? lowerWorking[index + item.key.length] : '';
                if ((before && ALNUM_RE.test(before)) || (after && ALNUM_RE.test(after))) continue;
            }
            matched = item;
            break;
        }

        if (matched) {
            let token = matched.entry[targetLang];
            const sourceFirstChar = working[index];
            if (!noSpace && sourceFirstChar && sourceFirstChar !== sourceFirstChar.toLowerCase()) {
                token = token.charAt(0).toLocaleUpperCase() + token.slice(1);
            }
            appendToken(token);
            translatedAlphaNum += (working.slice(index, index + matched.key.length).match(ALNUM_GLOBAL_RE) || []).length;
            index += matched.key.length;
            matches += 1;
            continue;
        }

        const char = working[index];
        if (!(noSpace && /\s/.test(char))) output += char;
        index += 1;
    }

    output = output.replace(/[ \t]{2,}/g, ' ').trim();
    if (matches === 0) {
        return { status: 'none', text, matches: 0 };
    }
    return {
        status: translatedAlphaNum >= totalAlphaNum ? 'glossary' : 'partial',
        text: output,
        matches
    };
}

/**
 * Offline demo translation. Deterministic, synchronous and network-free.
 * Returns a result with:
 *   status: 'exact' | 'detected' | 'glossary' | 'partial' | 'none' | 'same-language' | 'unsupported'
 *   text: translated text (or the original input when no sample applies; null when unsupported)
 *   message: optional user-facing note
 */
export function translateWithDemo({ text, sourceCode, targetCode }) {
    const input = String(text ?? '').trim();
    const source = baseLanguageCode(sourceCode);
    const target = baseLanguageCode(targetCode);

    if (!DEMO_LANGUAGES[source] || !DEMO_LANGUAGES[target]) {
        return {
            status: 'unsupported',
            text: null,
            message: `Demo mode supports ${listDemoLanguages()}. Choose one of those languages, or run the local server with Ollama for full language coverage.`
        };
    }

    if (!input) {
        return { status: 'none', text: '', message: 'Enter some text to translate.' };
    }

    if (source === target) {
        return { status: 'same-language', text: input, message: null };
    }

    const direct = findPhraseByTranslation(input, source);
    if (direct) {
        return { status: 'exact', text: direct.translations[target], message: null };
    }

    for (const lang of DEMO_LANGUAGE_CODES) {
        if (lang === source || lang === target) continue;
        const phrase = findPhraseByTranslation(input, lang);
        if (phrase) {
            return {
                status: 'detected',
                text: phrase.translations[target],
                detectedLanguage: lang,
                message: `Detected a ${DEMO_LANGUAGES[lang]} sample phrase and translated it to ${DEMO_LANGUAGES[target]}.`
            };
        }
    }

    const glossary = glossaryTranslate(input, source, target);
    if (glossary.status === 'none') {
        return {
            status: 'none',
            text: input,
            message: 'This text is not in the offline sample set. Start the local server with Ollama TranslateGemma for full translations.'
        };
    }

    return {
        status: glossary.status,
        text: glossary.text,
        message: glossary.status === 'partial'
            ? 'Demo mode translated the words it knows and left the rest unchanged.'
            : null
    };
}
