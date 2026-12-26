import { spawnSync } from 'node:child_process';
import { DEFAULT_MODEL, DEFAULT_OLLAMA_URL, hasModel } from './lib/translate.js';

try {
    process.loadEnvFile?.();
} catch (error) {
    if (error?.code !== 'ENOENT') throw error;
}

const args = new Set(process.argv.slice(2));
const ollamaUrl = (process.env.OLLAMA_URL || DEFAULT_OLLAMA_URL).replace(/\/+$/, '');
const model = process.env.OLLAMA_MODEL || DEFAULT_MODEL;
const MIN_NODE_MAJOR = 20;

function printHelp() {
    console.log(`Translation Studio setup check

Usage:
  npm run setup              Check Node.js, Ollama, the Ollama server and the model
  npm run setup -- --pull    Also pull the model (ollama pull ${model}) when it is missing
  npm run setup -- --help    Show this help

Environment variables: OLLAMA_URL, OLLAMA_MODEL (see .env.example).`);
}

function checkNode() {
    const major = Number.parseInt(process.versions.node.split('.')[0], 10);
    if (major >= MIN_NODE_MAJOR) {
        console.log(`[ok] Node.js ${process.versions.node}`);
        return true;
    }
    console.log(`[warn] Node.js ${process.versions.node} detected; Node.js ${MIN_NODE_MAJOR} or newer is required.`);
    return false;
}

function checkOllamaCli() {
    const result = spawnSync('ollama', ['--version'], { encoding: 'utf8' });
    if (result.error || result.status !== 0) {
        console.log('[missing] Ollama CLI not found in PATH.');
        console.log('          Install it from https://ollama.com/download and run this check again.');
        return false;
    }
    const version = (result.stdout || result.stderr || '').trim().split(/\r?\n/)[0];
    console.log(`[ok] ${version || 'Ollama CLI found'}`);
    return true;
}

async function fetchInstalledModels() {
    try {
        const response = await fetch(`${ollamaUrl}/api/tags`, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(2500)
        });
        if (!response.ok) {
            console.log(`[warn] Ollama at ${ollamaUrl} answered with HTTP ${response.status}.`);
            return null;
        }
        const data = await response.json();
        return Array.isArray(data?.models)
            ? data.models.map((entry) => entry?.name || entry?.model).filter((name) => typeof name === 'string')
            : [];
    } catch {
        return null;
    }
}

function pullModel() {
    console.log(`Pulling ${model} ... this can take a while depending on your connection.`);
    const result = spawnSync('ollama', ['pull', model], { stdio: 'inherit' });
    if (result.error || result.status !== 0) {
        console.log(`[error] Could not pull ${model}. Run "ollama pull ${model}" manually to see the full output.`);
        return false;
    }
    console.log(`[ok] Pulled ${model}`);
    return true;
}

async function main() {
    if (args.has('--help') || args.has('-h')) {
        printHelp();
        return;
    }

    console.log('Translation Studio setup check');
    console.log('------------------------------');

    checkNode();
    const cliAvailable = checkOllamaCli();
    const models = await fetchInstalledModels();

    if (models === null) {
        console.log(`[missing] Ollama server is not reachable at ${ollamaUrl}.`);
        console.log('          Start it with "ollama serve" (the desktop app starts it automatically).');
        console.log('          Until then, the app runs in built-in demo mode.');
    } else if (hasModel(models, model)) {
        console.log(`[ok] Model "${model}" is installed. Full translations are available after "npm start".`);
    } else {
        console.log(`[missing] Model "${model}" is not installed.`);
        if (args.has('--pull') && cliAvailable) {
            pullModel();
        } else {
            console.log(`          Run "npm run setup -- --pull" or "ollama pull ${model}" to download it.`);
            console.log('          Until then, the app runs in built-in demo mode.');
        }
    }

    console.log('');
    console.log('Next steps:');
    console.log('  npm start        Start the local app (default: http://127.0.0.1:3000)');
    console.log('  npm run build    Build the static demo site into dist/ for Vercel or any static host');
    console.log('  npm test         Run the automated tests (no Ollama required)');
}

main().catch((error) => {
    console.error(`Setup check failed: ${error.message}`);
    process.exitCode = 1;
});
