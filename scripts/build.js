import { cp, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(rootDir, 'public');
const outputDir = path.join(rootDir, 'dist');

const REQUIRED_FILES = [
    'index.html',
    'app.js',
    'style.css',
    'languages.js',
    'demo-data.js',
    'demo-translate.js',
    'favicon.svg'
];

function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} kB`;
}

async function main() {
    for (const file of REQUIRED_FILES) {
        const filePath = path.join(sourceDir, file);
        const info = await stat(filePath).catch(() => null);
        if (!info?.isFile() || info.size === 0) {
            throw new Error(`Missing or empty required file: public/${file}`);
        }
    }

    const html = await readFile(path.join(sourceDir, 'index.html'), 'utf8');
    if (!html.includes('<title>Translation Studio')) {
        throw new Error('public/index.html is missing the "Translation Studio" title.');
    }
    if (!html.includes('src="app.js"') || !html.includes('href="style.css"')) {
        throw new Error('public/index.html is missing the app.js or style.css reference.');
    }

    await rm(outputDir, { recursive: true, force: true });
    await mkdir(outputDir, { recursive: true });
    await cp(sourceDir, outputDir, { recursive: true });

    const entries = await readdir(outputDir, { withFileTypes: true });
    let totalBytes = 0;
    const lines = [];

    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
        if (!entry.isFile()) throw new Error(`Unexpected directory in build output: ${entry.name}`);
        const info = await stat(path.join(outputDir, entry.name));
        totalBytes += info.size;
        lines.push(`  ${entry.name.padEnd(20)} ${formatSize(info.size)}`);
    }

    console.log('Built static site into dist/');
    console.log(lines.join('\n'));
    console.log(`  ${String(entries.length).padStart(2)} files, ${formatSize(totalBytes)} total`);
    console.log('The static build runs in demo mode unless it is served together with server.js.');
}

main().catch((error) => {
    console.error(`Build failed: ${error.message}`);
    process.exitCode = 1;
});
