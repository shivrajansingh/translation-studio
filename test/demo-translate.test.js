import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_GLOSSARY, DEMO_LANGUAGES, DEMO_PHRASES } from '../public/demo-data.js';
import {
    DEMO_LANGUAGE_CODES,
    baseLanguageCode,
    getDemoCoverage,
    getDemoLanguageName,
    getExamplePhrases,
    translateWithDemo
} from '../public/demo-translate.js';

test('demo data covers every language for every phrase and glossary entry', () => {
    assert.equal(DEMO_LANGUAGE_CODES.length, 9);
    assert.ok(DEMO_PHRASES.length >= 15);
    assert.ok(DEMO_GLOSSARY.length >= 50);

    const ids = new Set();
    for (const phrase of DEMO_PHRASES) {
        assert.ok(phrase.id && !ids.has(phrase.id), `duplicate or missing phrase id: ${phrase.id}`);
        ids.add(phrase.id);
        for (const code of DEMO_LANGUAGE_CODES) {
            assert.ok(typeof phrase.translations[code] === 'string' && phrase.translations[code].trim(), `${phrase.id} is missing ${code}`);
        }
    }

    for (const entry of DEMO_GLOSSARY) {
        for (const code of DEMO_LANGUAGE_CODES) {
            assert.ok(typeof entry[code] === 'string' && entry[code].trim(), `glossary "${entry.en}" is missing ${code}`);
        }
    }

    const coverage = getDemoCoverage();
    assert.equal(coverage.languages.length, Object.keys(DEMO_LANGUAGES).length);
    assert.equal(coverage.phraseCount, DEMO_PHRASES.length);
});

test('baseLanguageCode and helpers handle region and script variants', () => {
    assert.equal(baseLanguageCode('zh-Hans'), 'zh');
    assert.equal(baseLanguageCode('ES-mx'), 'es');
    assert.equal(baseLanguageCode('en_US'), 'en');
    assert.equal(baseLanguageCode(null), '');
    assert.equal(getDemoLanguageName('pt-BR'), 'Portuguese');
    assert.equal(getDemoLanguageName('ko'), null);
});

test('example phrases are non-empty English sentences', () => {
    const examples = getExamplePhrases();
    assert.ok(examples.length >= 3);
    for (const example of examples) {
        assert.ok(DEMO_PHRASES.some((phrase) => phrase.translations.en === example));
    }
});

test('exact sample phrase translates between demo languages', () => {
    const result = translateWithDemo({ text: 'Hello, how are you?', sourceCode: 'en', targetCode: 'es' });
    assert.equal(result.status, 'exact');
    assert.equal(result.text, 'Hola, ¿cómo estás?');
});

test('phrase matching is case-insensitive and ignores surrounding punctuation', () => {
    const upper = translateWithDemo({ text: 'HELLO, HOW ARE YOU', sourceCode: 'en-US', targetCode: 'es-MX' });
    assert.equal(upper.status, 'exact');
    assert.equal(upper.text, 'Hola, ¿cómo estás?');

    const fromSpanish = translateWithDemo({ text: 'hola, ¿cómo estás?', sourceCode: 'es', targetCode: 'fr' });
    assert.equal(fromSpanish.status, 'exact');
    assert.equal(fromSpanish.text, 'Bonjour, comment allez-vous ?');

    const fromChinese = translateWithDemo({ text: '你好，你好吗？', sourceCode: 'zh-Hans', targetCode: 'en' });
    assert.equal(fromChinese.status, 'exact');
    assert.equal(fromChinese.text, 'Hello, how are you?');
});

test('straight and typographic apostrophes are treated the same', () => {
    const result = translateWithDemo({ text: "I don't understand. Can you repeat that?", sourceCode: 'en', targetCode: 'de' });
    assert.equal(result.status, 'exact');
    assert.equal(result.text, 'Ich verstehe nicht. Können Sie das wiederholen?');
});

test('auto-detects a sample phrase typed in another demo language', () => {
    const result = translateWithDemo({ text: 'Bonjour, comment allez-vous ?', sourceCode: 'en', targetCode: 'de' });
    assert.equal(result.status, 'detected');
    assert.equal(result.detectedLanguage, 'fr');
    assert.equal(result.text, 'Hallo, wie geht es Ihnen?');
    assert.match(result.message, /French/);
});

test('glossary fallback translates known words exactly', () => {
    const single = translateWithDemo({ text: 'water', sourceCode: 'en', targetCode: 'de' });
    assert.equal(single.status, 'glossary');
    assert.equal(single.text, 'Wasser');

    const multiWordKey = translateWithDemo({ text: 'good morning', sourceCode: 'en', targetCode: 'ja' });
    assert.equal(multiWordKey.status, 'glossary');
    assert.equal(multiWordKey.text, 'おはようございます');

    const sentence = translateWithDemo({ text: 'Hello world!', sourceCode: 'en', targetCode: 'es' });
    assert.equal(sentence.status, 'glossary');
    assert.equal(sentence.text, 'Hola mundo!');

    const french = translateWithDemo({ text: "s'il vous plaît", sourceCode: 'fr', targetCode: 'en' });
    assert.equal(french.status, 'glossary');
    assert.equal(french.text, 'please');
});

test('glossary fallback marks partial translations and keeps unknown words', () => {
    const result = translateWithDemo({ text: 'coffee and tea', sourceCode: 'en', targetCode: 'de' });
    assert.equal(result.status, 'partial');
    assert.equal(result.text, 'Kaffee and Tee');
    assert.match(result.message, /translated the words it knows/);
});

test('unknown text returns the original input with a none status', () => {
    const result = translateWithDemo({ text: 'Quantum flux capacitors are fictional.', sourceCode: 'en', targetCode: 'es' });
    assert.equal(result.status, 'none');
    assert.equal(result.text, 'Quantum flux capacitors are fictional.');
    assert.match(result.message, /not in the offline sample set/);
});

test('same-language requests return the text unchanged', () => {
    const result = translateWithDemo({ text: 'Hello', sourceCode: 'en', targetCode: 'en' });
    assert.equal(result.status, 'same-language');
    assert.equal(result.text, 'Hello');
});

test('languages outside the demo set are reported as unsupported', () => {
    const result = translateWithDemo({ text: 'Hello', sourceCode: 'en', targetCode: 'ko' });
    assert.equal(result.status, 'unsupported');
    assert.equal(result.text, null);
    assert.match(result.message, /Demo mode supports/);
});

test('CJK targets do not gain spaces between glossary words', () => {
    const result = translateWithDemo({ text: 'water coffee tea', sourceCode: 'en', targetCode: 'zh-Hans' });
    assert.equal(result.status, 'glossary');
    assert.equal(result.text, '水咖啡茶');
});
