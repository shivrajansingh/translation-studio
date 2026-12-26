import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import open from 'open';
import {
    DEFAULT_MODEL,
    DEFAULT_OLLAMA_URL,
    buildPrompt,
    extractChatContent,
    hasModel,
    validateTranslateRequest
} from './lib/translate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

try {
    process.loadEnvFile?.();
} catch (error) {
    if (error?.code !== 'ENOENT') throw error;
}

function readInteger(name, fallback, { min = 0 } = {}) {
    const raw = process.env[name];
    if (raw === undefined || raw === '') return fallback;
    const value = Number.parseInt(raw, 10);
    return Number.isFinite(value) && value >= min ? value : fallback;
}

const CONTENT_SECURITY_POLICY = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'"
].join('; ');

function securityHeaders(req, res, next) {
    res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
}

function createRateLimiter({ windowMs, max }) {
    const hits = new Map();

    return function rateLimit(req, res, next) {
        const now = Date.now();
        const key = req.ip || req.socket.remoteAddress || 'unknown';
        let entry = hits.get(key);

        if (!entry || entry.resetAt <= now) {
            entry = { count: 0, resetAt: now + windowMs };
            hits.set(key, entry);
        }
        entry.count += 1;

        if (hits.size > 5000) {
            for (const [hitKey, hit] of hits) {
                if (hit.resetAt <= now) hits.delete(hitKey);
            }
        }

        const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
        res.setHeader('RateLimit-Limit', String(max));
        res.setHeader('RateLimit-Remaining', String(Math.max(0, max - entry.count)));
        res.setHeader('RateLimit-Reset', String(resetSeconds));

        if (entry.count > max) {
            res.setHeader('Retry-After', String(resetSeconds));
            return res.status(429).json({
                error: 'Too many translation requests. Please wait a moment and try again.',
                code: 'rate_limited'
            });
        }

        return next();
    };
}

async function readErrorDetail(response) {
    try {
        const raw = await response.text();
        try {
            const parsed = JSON.parse(raw);
            if (typeof parsed?.error === 'string') return parsed.error;
        } catch {
            // Response was not JSON; fall through to the raw text.
        }
        return raw;
    } catch {
        return '';
    }
}

export function createApp(options = {}) {
    const config = {
        publicDir: options.publicDir || PUBLIC_DIR,
        ollamaUrl: (options.ollamaUrl || process.env.OLLAMA_URL || DEFAULT_OLLAMA_URL).replace(/\/+$/, ''),
        model: options.model || process.env.OLLAMA_MODEL || DEFAULT_MODEL,
        requestTimeoutMs: options.requestTimeoutMs ?? readInteger('OLLAMA_TIMEOUT_MS', 120000, { min: 1000 }),
        healthTimeoutMs: options.healthTimeoutMs ?? 1500,
        rateLimit: {
            windowMs: options.rateLimit?.windowMs ?? readInteger('RATE_LIMIT_WINDOW_MS', 60000, { min: 1000 }),
            max: options.rateLimit?.max ?? readInteger('RATE_LIMIT_MAX', 30, { min: 1 })
        },
        logger: options.logger ?? console
    };

    const app = express();
    const rateLimit = createRateLimiter(config.rateLimit);

    app.disable('x-powered-by');
    app.use(securityHeaders);
    app.use(express.json({ limit: '16kb' }));

    async function getOllamaStatus() {
        const status = { reachable: false, model: config.model, modelInstalled: false };
        try {
            const response = await fetch(`${config.ollamaUrl}/api/tags`, {
                headers: { Accept: 'application/json' },
                signal: AbortSignal.timeout(config.healthTimeoutMs)
            });
            status.reachable = true;
            if (!response.ok) return status;
            const data = await response.json();
            const names = Array.isArray(data?.models)
                ? data.models.map((entry) => entry?.name || entry?.model).filter((name) => typeof name === 'string')
                : [];
            status.modelInstalled = hasModel(names, config.model);
        } catch {
            // Ollama is not running or not reachable at OLLAMA_URL.
        }
        return status;
    }

    app.get('/api/health', async (req, res) => {
        const ollama = await getOllamaStatus();
        res.setHeader('Cache-Control', 'no-store');
        res.json({
            status: 'ok',
            service: 'translation-studio',
            ready: ollama.reachable && ollama.modelInstalled,
            ollama
        });
    });

    app.post('/api/translate', rateLimit, async (req, res) => {
        res.setHeader('Cache-Control', 'no-store');

        const validation = validateTranslateRequest(req.body);
        if (validation.error) {
            return res.status(400).json({ error: validation.error, code: validation.code });
        }

        const { text, sourceLang, targetLang, sameLanguage } = validation;

        if (sameLanguage) {
            return res.json({
                translation: text,
                model: null,
                mode: 'passthrough',
                sourceLang,
                targetLang
            });
        }

        const prompt = buildPrompt(text, sourceLang, targetLang);
        let response;

        try {
            response = await fetch(`${config.ollamaUrl}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({
                    model: config.model,
                    messages: [{ role: 'user', content: prompt }],
                    stream: false
                }),
                signal: AbortSignal.timeout(config.requestTimeoutMs)
            });
        } catch (error) {
            if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
                return res.status(504).json({
                    error: 'Ollama took too long to respond. Try again or use a shorter text.',
                    code: 'ollama_timeout'
                });
            }
            config.logger.error(`[translate] Ollama request failed: ${error?.message || error}`);
            return res.status(503).json({
                error: 'Could not reach Ollama. Make sure it is running (ollama serve) and OLLAMA_URL is correct.',
                code: 'ollama_unavailable'
            });
        }

        if (!response.ok) {
            const detail = await readErrorDetail(response);
            if (response.status === 404 || /not found/i.test(detail)) {
                return res.status(503).json({
                    error: `Ollama model "${config.model}" is not available. Run: ollama pull ${config.model}`,
                    code: 'model_not_found'
                });
            }
            config.logger.error(`[translate] Ollama returned HTTP ${response.status}: ${detail.slice(0, 300)}`);
            return res.status(502).json({
                error: 'Ollama could not complete the translation.',
                code: 'ollama_error'
            });
        }

        let data;
        try {
            data = await response.json();
        } catch {
            return res.status(502).json({
                error: 'Ollama returned an unreadable response.',
                code: 'ollama_error'
            });
        }

        const translation = extractChatContent(data);
        if (!translation) {
            return res.status(502).json({
                error: 'Ollama returned an empty translation.',
                code: 'empty_translation'
            });
        }

        return res.json({
            translation,
            model: config.model,
            mode: 'ollama',
            sourceLang,
            targetLang
        });
    });

    app.use('/api', (req, res) => {
        res.status(404).json({ error: 'API route not found.', code: 'not_found' });
    });

    app.use(express.static(config.publicDir, { index: 'index.html' }));

    app.use((err, req, res, next) => {
        if (res.headersSent) return next(err);
        if (err?.type === 'entity.too.large') {
            return res.status(413).json({ error: 'Request body is too large.', code: 'payload_too_large' });
        }
        if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err?.status === 400)) {
            return res.status(400).json({ error: 'Request body must be valid JSON.', code: 'invalid_json' });
        }
        config.logger.error(`[server] Unhandled error: ${err?.message || err}`);
        return res.status(500).json({ error: 'Internal server error.', code: 'internal_error' });
    });

    return app;
}

const isMainModule = Boolean(process.argv[1])
    && path.resolve(process.argv[1]).toLowerCase() === __filename.toLowerCase();

if (isMainModule) {
    const port = readInteger('PORT', 3000, { min: 1 });
    const host = process.env.HOST || '127.0.0.1';
    const shouldOpenBrowser = /^(1|true|yes)$/i.test(process.env.OPEN_BROWSER || '');
    const app = createApp();

    const server = app.listen(port, host, async () => {
        const displayHost = host === '0.0.0.0' || host === '::' ? 'localhost' : host;
        const url = `http://${displayHost}:${port}`;
        console.log(`Translation Studio is running at ${url}`);
        console.log('Static demo mode works without Ollama; start Ollama and pull the model for full translations.');

        if (shouldOpenBrowser) {
            try {
                await open(url);
                console.log('Opened the browser.');
            } catch (error) {
                console.error(`Could not open the browser automatically: ${error.message}`);
            }
        }
    });

    server.on('error', (error) => {
        if (error.code === 'EADDRINUSE') {
            console.error(`Port ${port} is already in use. Set PORT to a free port and try again.`);
        } else {
            console.error(`Server error: ${error.message}`);
        }
        process.exitCode = 1;
    });
}
