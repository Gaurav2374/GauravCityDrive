import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const webDirectory = resolve(projectRoot, 'www');

await mkdir(webDirectory, { recursive: true });

for (const file of ['index.html', 'style.css', 'game.js']) {
    await copyFile(resolve(projectRoot, file), resolve(webDirectory, file));
}

console.log('Copied the game files into www/.');
