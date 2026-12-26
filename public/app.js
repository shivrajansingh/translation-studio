import { LANGUAGES } from './languages.js';
import {
    getDemoLanguageName,
    getExamplePhrases,
    translateWithDemo
} from './demo-translate.js';

const MAX_CHARS = 5000;
const THEME_STORAGE_KEY = 'translation-studio-theme';
const HEALTH_TIMEOUT_MS = 2500;
const LOCAL_TIMEOUT_MS = 130000;
const DEMO_DELAY_MS = 280;

const urlParams = new URLSearchParams(window.location.search);
const forceDemo = urlParams.get('demo') === '1';
const demoDisabled = urlParams.get('demo') === '0';

const state = {
    sourceLang: { code: 'en', name: 'English' },
    targetLang: { code: 'es', name: 'Spanish' },
    isTranslating: false,
    theme: 'dark',
    mode: 'checking',
    lastResult: null
};

const sourceSelect = document.getElementById('source-language-select');
const targetSelect = document.getElementById('target-language-select');
const sourceText = document.getElementById('source-text');
const translatedText = document.getElementById('translated-text');
const resultMeta = document.getElementById('result-meta');
const translateBtn = document.getElementById('translate-btn');
const swapBtn = document.getElementById('swap-languages');
const copyBtn = document.getElementById('copy-text');
const clearBtn = document.getElementById('clear-text');
const charCount = document.getElementById('char-count');
const themeToggle = document.getElementById('theme-toggle');
const loader = document.getElementById('loader');
const toast = document.getElementById('error-toast');
const toastMessage = document.getElementById('toast-message');
const modeBadge = document.getElementById('mode-badge');
const modeLabel = document.getElementById('mode-label');
const modeNotice = document.getElementById('mode-notice');
const examplesContainer = document.getElementById('examples');

let backendCheck = null;
let toastTimer = null;

// Theme
function readStoredTheme() {
    try {
        return window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
        return null;
    }
}

function storeTheme(theme) {
    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Storage can be unavailable in private browsing modes; theming still works for the session.
    }
}

function applyTheme(theme) {
    state.theme = theme;
    document.body.classList.toggle('dark-theme', theme === 'dark');
    document.body.classList.toggle('light-theme', theme === 'light');
    themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
    themeToggle.title = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
}

// Language dropdowns
function populateLanguageOptions(selectElement, stateKey) {
    const list = selectElement.querySelector('.options-list');
    const trigger = selectElement.querySelector('.select-trigger');
    const triggerValue = selectElement.querySelector('.selected-value');
    const searchInput = selectElement.querySelector('.lang-search');
    const optionsPanel = selectElement.querySelector('.select-options');

    function renderOptions(filter = '') {
        const needle = filter.trim().toLowerCase();
        const filtered = LANGUAGES.filter((lang) =>
            lang.name.toLowerCase().includes(needle) || lang.code.toLowerCase().includes(needle)
        );
        list.replaceChildren();

        if (filtered.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'option-empty';
            empty.textContent = 'No languages found';
            list.appendChild(empty);
            return;
        }

        const fragment = document.createDocumentFragment();
        filtered.forEach((lang) => {
            const isSelected = state[stateKey].code === lang.code;
            const option = document.createElement('div');
            option.className = 'option' + (isSelected ? ' selected' : '');
            option.setAttribute('role', 'option');
            option.setAttribute('aria-selected', String(isSelected));
            option.dataset.code = lang.code;
            option.textContent = `${lang.name} (${lang.code})`;
            option.addEventListener('click', (event) => {
                event.stopPropagation();
                state[stateKey] = lang;
                triggerValue.textContent = `${lang.name} (${lang.code})`;
                closeAllDropdowns();
            });
            fragment.appendChild(option);
        });
        list.appendChild(fragment);
    }

    function openDropdown() {
        closeAllDropdowns();
        selectElement.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        searchInput.value = '';
        renderOptions();
        searchInput.focus();
    }

    trigger.addEventListener('click', (event) => {
        event.stopPropagation();
        if (selectElement.classList.contains('active')) {
            closeAllDropdowns();
        } else {
            openDropdown();
        }
    });

    trigger.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            trigger.click();
        }
    });

    optionsPanel.addEventListener('click', (event) => event.stopPropagation());
    searchInput.addEventListener('input', (event) => renderOptions(event.target.value));
    searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            event.stopPropagation();
            closeAllDropdowns();
            trigger.focus();
        } else if (event.key === 'Enter') {
            const firstOption = list.querySelector('.option');
            if (firstOption) firstOption.click();
        }
    });

    renderOptions();
}

function closeAllDropdowns() {
    document.querySelectorAll('.custom-select').forEach((select) => {
        select.classList.remove('active');
        const trigger = select.querySelector('.select-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
}

function updateSelectDisplay(selectElement, lang) {
    selectElement.querySelector('.selected-value').textContent = `${lang.name} (${lang.code})`;
    selectElement.querySelectorAll('.option').forEach((option) => {
        const isSelected = option.dataset.code === lang.code;
        option.classList.toggle('selected', isSelected);
        option.setAttribute('aria-selected', String(isSelected));
    });
}

function setLanguage(selectElement, stateKey, code) {
    const lang = LANGUAGES.find((item) => item.code === code);
    if (!lang) return;
    state[stateKey] = lang;
    updateSelectDisplay(selectElement, lang);
}

// Mode badge + notices
function setModeBadge(kind, label, title) {
    modeBadge.classList.remove('checking', 'local', 'demo');
    modeBadge.classList.add(kind);
    modeLabel.textContent = label;
    modeBadge.title = title;
}

function showNotice(message) {
    if (!message) {
        modeNotice.textContent = '';
        modeNotice.classList.add('hidden');
        return;
    }
    modeNotice.textContent = message;
    modeNotice.classList.remove('hidden');
}

function applyLocalMode(model) {
    state.mode = 'local';
    setModeBadge('local', 'Local model', `Ollama is ready (${model}). Translations run on your machine.`);
    showNotice('');
}

function applyDemoMode(message) {
    state.mode = 'demo';
    setModeBadge('demo', 'Demo mode', 'Offline sample translations. Run the local server with Ollama for full translations.');
    showNotice(message);
}

function applyOfflineMode(message) {
    state.mode = 'offline';
    setModeBadge('demo', 'Server offline', 'The local translation server could not be reached.');
    showNotice(message);
}

// Backend detection
function detectBackend() {
    if (!backendCheck) backendCheck = runBackendCheck();
    return backendCheck;
}

async function runBackendCheck() {
    if (forceDemo) {
        applyDemoMode('Demo mode is on (demo=1). Translations use the built-in offline sample data.');
        return;
    }

    let health = null;
    try {
        const response = await fetch('/api/health', {
            headers: { Accept: 'application/json' },
            cache: 'no-store',
            signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS)
        });
        const contentType = response.headers.get('content-type') || '';
        if (response.ok && contentType.includes('application/json')) {
            health = await response.json();
        }
    } catch {
        health = null;
    }

    if (health?.ready) {
        applyLocalMode(health.ollama?.model || 'translategemma');
        return;
    }

    let problem = 'Demo mode: no local Translation Studio server was detected, so translations use the built-in offline sample data. Run the app locally with Ollama for full, unrestricted translations.';

    if (health) {
        const ollama = health.ollama || {};
        const model = ollama.model || 'translategemma';
        if (!ollama.reachable) {
            problem = 'Demo mode: the local server is running, but Ollama is not reachable. Start Ollama (for example with "ollama serve") to enable TranslateGemma.';
        } else if (!ollama.modelInstalled) {
            problem = `Demo mode: Ollama is running, but the "${model}" model is not installed. Run "ollama pull ${model}" to enable it.`;
        } else {
            problem = 'Demo mode: the local model is not ready yet, so sample translations are used.';
        }
    }

    if (demoDisabled) {
        applyOfflineMode(`${problem} The ?demo=0 setting disables the sample fallback, so translations will fail until the local model is ready.`);
    } else {
        applyDemoMode(problem);
    }
}

// Result + toast helpers
function showResult(text, meta) {
    state.lastResult = { text, meta };
    translatedText.textContent = text;
    translatedText.classList.remove('empty');
    resultMeta.textContent = meta || '';
    resultMeta.classList.toggle('hidden', !meta);
}

function clearResult() {
    state.lastResult = null;
    translatedText.textContent = '';
    translatedText.classList.add('empty');
    resultMeta.textContent = '';
    resultMeta.classList.add('hidden');
}

function showToast(message, variant = 'error') {
    toastMessage.textContent = message;
    toast.classList.remove('hidden', 'error', 'info');
    toast.classList.add(variant);
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.add('hidden'), variant === 'info' ? 6500 : 5000);
}

function formatDuration(milliseconds) {
    if (milliseconds < 1000) return `${Math.max(1, Math.round(milliseconds))} ms`;
    return `${(milliseconds / 1000).toFixed(1)} s`;
}

function delay(milliseconds) {
    return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

// Input helpers
function updateCharCount() {
    const length = sourceText.value.length;
    charCount.textContent = `${length} / ${MAX_CHARS}`;
    charCount.classList.toggle('over-limit', length > MAX_CHARS);
}

function autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 420)}px`;
}

// Example chips
function buildExamples() {
    const phrases = getExamplePhrases();
    if (!examplesContainer || phrases.length === 0) return;

    phrases.forEach((phrase) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'example-chip';
        button.textContent = phrase;
        button.addEventListener('click', () => {
            setLanguage(sourceSelect, 'sourceLang', 'en');
            const targetIsUnusable = state.targetLang.code === 'en'
                || (state.mode === 'demo' && !getDemoLanguageName(state.targetLang.code));
            if (targetIsUnusable) setLanguage(targetSelect, 'targetLang', 'es');

            sourceText.value = phrase;
            updateCharCount();
            autoResize(sourceText);
            performTranslation();
        });
        examplesContainer.appendChild(button);
    });
    examplesContainer.classList.remove('hidden');
}

// Event listeners
function setupEventListeners() {
    document.addEventListener('click', closeAllDropdowns);

    swapBtn.addEventListener('click', () => {
        const previousSource = sourceText.value;
        const previousResult = state.lastResult;

        [state.sourceLang, state.targetLang] = [state.targetLang, state.sourceLang];
        updateSelectDisplay(sourceSelect, state.sourceLang);
        updateSelectDisplay(targetSelect, state.targetLang);

        if (previousResult && previousResult.text) {
            sourceText.value = previousResult.text;
            if (previousSource.trim()) {
                showResult(previousSource, 'Swapped text');
            } else {
                clearResult();
            }
            updateCharCount();
            autoResize(sourceText);
        }
    });

    sourceText.addEventListener('input', () => {
        updateCharCount();
        autoResize(sourceText);
    });

    sourceText.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            performTranslation();
        }
    });

    clearBtn.addEventListener('click', () => {
        sourceText.value = '';
        clearResult();
        updateCharCount();
        autoResize(sourceText);
        sourceText.focus();
    });

    copyBtn.addEventListener('click', async () => {
        const text = state.lastResult?.text;
        if (!text) return;

        try {
            await navigator.clipboard.writeText(text);
            const originalIcon = copyBtn.innerHTML;
            copyBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
            window.setTimeout(() => {
                copyBtn.innerHTML = originalIcon;
            }, 2000);
        } catch {
            showToast('Could not copy to the clipboard. Copy the text manually instead.', 'error');
        }
    });

    translateBtn.addEventListener('click', performTranslation);

    themeToggle.addEventListener('click', () => {
        const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        storeTheme(nextTheme);
    });
}

// Translation
async function performTranslation() {
    if (state.isTranslating) return;

    const text = sourceText.value.trim();
    if (!text) {
        showToast('Enter some text to translate first.', 'info');
        sourceText.focus();
        return;
    }
    if (text.length > MAX_CHARS) {
        showToast(`This text is too long. Please keep it under ${MAX_CHARS.toLocaleString()} characters.`, 'error');
        return;
    }

    if (state.mode === 'checking') await detectBackend();

    state.isTranslating = true;
    loader.classList.remove('hidden');
    translateBtn.disabled = true;
    clearResult();

    try {
        if (state.mode === 'demo') {
            await runDemoTranslation(text);
        } else {
            await runLocalTranslation(text);
        }
    } finally {
        state.isTranslating = false;
        loader.classList.add('hidden');
        translateBtn.disabled = false;
    }
}

async function requestLocalTranslation(text) {
    let response;
    try {
        response = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                text,
                sourceLang: { code: state.sourceLang.code },
                targetLang: { code: state.targetLang.code }
            }),
            signal: AbortSignal.timeout(LOCAL_TIMEOUT_MS)
        });
    } catch {
        const error = new Error('Could not reach the local translation server.');
        error.status = undefined;
        throw error;
    }

    let data = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
        try {
            data = await response.json();
        } catch {
            data = null;
        }
    }

    if (!response.ok) {
        const error = new Error(data?.error || `Translation request failed (HTTP ${response.status}).`);
        error.status = response.status;
        error.code = data?.code;
        throw error;
    }

    if (!data || typeof data.translation !== 'string') {
        const error = new Error('The server returned an unexpected response.');
        error.status = 502;
        throw error;
    }

    return data;
}

async function runLocalTranslation(text) {
    const startedAt = performance.now();
    let data;

    try {
        data = await requestLocalTranslation(text);
    } catch (error) {
        const status = error.status;
        const canFallBack = !forceDemo && !demoDisabled && state.mode !== 'offline'
            && (status === undefined || [404, 405, 501, 502, 503].includes(status));

        if (canFallBack) {
            applyDemoMode('Demo mode: the local TranslateGemma model is not available right now, so this translation uses the built-in offline sample data.');
            await runDemoTranslation(text);
        } else {
            showToast(error.message || 'Translation failed. Please try again.', 'error');
        }
        return;
    }

    const elapsedMs = Math.round(performance.now() - startedAt);
    if (data.mode === 'passthrough') {
        showResult(data.translation, 'Same language · text unchanged');
    } else {
        showResult(data.translation, `Local model (${data.model || 'translategemma'}) · ${formatDuration(elapsedMs)}`);
    }
}

async function runDemoTranslation(text) {
    await delay(DEMO_DELAY_MS);
    const result = translateWithDemo({
        text,
        sourceCode: state.sourceLang.code,
        targetCode: state.targetLang.code
    });

    switch (result.status) {
        case 'unsupported':
            clearResult();
            showToast(result.message, 'info');
            break;
        case 'none':
            showResult(result.text, 'Demo mode · no sample match');
            showToast(result.message, 'info');
            break;
        case 'same-language':
            showResult(result.text, 'Same language · text unchanged');
            break;
        case 'exact':
            showResult(result.text, 'Demo mode · sample phrase');
            break;
        case 'detected': {
            const detectedName = getDemoLanguageName(result.detectedLanguage) || result.detectedLanguage;
            showResult(result.text, `Demo mode · detected ${detectedName}`);
            showToast(result.message, 'info');
            break;
        }
        case 'glossary':
            showResult(result.text, 'Demo mode · word glossary');
            break;
        case 'partial':
            showResult(result.text, 'Demo mode · partial glossary');
            showToast(result.message, 'info');
            break;
        default:
            showResult(result.text, 'Demo mode');
    }
}

// Initialize
function init() {
    const storedTheme = readStoredTheme();
    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)')?.matches === true;
    applyTheme(storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : (prefersLight ? 'light' : 'dark'));

    populateLanguageOptions(sourceSelect, 'sourceLang');
    populateLanguageOptions(targetSelect, 'targetLang');
    setupEventListeners();
    buildExamples();
    updateCharCount();
    detectBackend();
}

init();
