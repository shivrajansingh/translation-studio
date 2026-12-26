import { LANGUAGES } from '../public/languages.js';

export const MAX_TEXT_LENGTH = 5000;
export const DEFAULT_MODEL = 'translategemma';
export const DEFAULT_OLLAMA_URL = 'http://127.0.0.1:11434';

const LANGUAGE_BY_CODE = new Map(LANGUAGES.map((lang) => [lang.code.toLowerCase(), lang]));

export function findLanguage(code) {
    if (typeof code !== 'string') return null;
    return LANGUAGE_BY_CODE.get(code.trim().toLowerCase()) || null;
}

/**
 * TranslateGemma instruction template. The blank line (two newlines) before the
 * source text is part of the prompt format the model was trained on.
 */
export function buildPrompt(text, source, target) {
    return `You are a professional ${source.name} (${source.code}) to ${target.name} (${target.code}) translator. Your goal is to accurately convey the meaning and nuances of the original ${source.name} text while adhering to ${target.name} grammar, vocabulary, and cultural sensitivities.
Produce only the ${target.name} translation, without any additional explanations or commentary. Please translate the following ${source.name} text into ${target.name}:


${text}`;
}

function readLanguageCode(value) {
    if (typeof value === 'string') return value;
    if (value && typeof value === 'object' && typeof value.code === 'string') return value.code;
    return null;
}

/**
 * Validates and normalizes a /api/translate request body.
 * Only `text`, `sourceLang.code` and `targetLang.code` are used; display names
 * are resolved from the built-in language list so callers cannot inject
 * arbitrary text into the model prompt through language fields.
 */
export function validateTranslateRequest(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return { error: 'Request body must be a JSON object.', code: 'invalid_body' };
    }

    const { text, sourceLang, targetLang } = body;

    if (typeof text !== 'string') {
        return { error: 'Field "text" must be a string.', code: 'invalid_text' };
    }

    const trimmed = text.trim();
    if (!trimmed) {
        return { error: 'Field "text" must not be empty.', code: 'invalid_text' };
    }
    if (trimmed.length > MAX_TEXT_LENGTH) {
        return { error: `Text is too long. The maximum is ${MAX_TEXT_LENGTH} characters.`, code: 'text_too_long' };
    }

    const source = findLanguage(readLanguageCode(sourceLang));
    if (!source) {
        return { error: 'Unsupported source language code.', code: 'unsupported_language' };
    }

    const target = findLanguage(readLanguageCode(targetLang));
    if (!target) {
        return { error: 'Unsupported target language code.', code: 'unsupported_language' };
    }

    return {
        text: trimmed,
        sourceLang: { code: source.code, name: source.name },
        targetLang: { code: target.code, name: target.name },
        sameLanguage: source.code.toLowerCase() === target.code.toLowerCase()
    };
}

export function hasModel(modelNames, model) {
    if (!Array.isArray(modelNames)) return false;
    if (modelNames.includes(model)) return true;
    return !model.includes(':') && modelNames.includes(`${model}:latest`);
}

export function extractChatContent(data) {
    const content = data?.message?.content;
    if (typeof content !== 'string') return null;
    const trimmed = content.trim();
    return trimmed || null;
}
