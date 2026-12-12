import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const build = join(root, 'build');
const failures = [];

const PAGES = ['index.html', 'methodology.html', 'privacy.html'];
const PAGE_URLS = {
	'index.html': '/',
	'methodology.html': '/methodology',
	'privacy.html': '/privacy'
};
const PAGE_FILES = {
	'': 'index.html',
	'index.html': 'index.html',
	'methodology': 'methodology.html',
	'privacy': 'privacy.html'
};
const EXPECTED_NAV = {
	'index.html': ['/methodology', '/privacy'],
	'methodology.html': ['/', '/privacy'],
	'privacy.html': ['/', '/methodology']
};
const EXPECTED_TITLES = {
	'index.html': 'Bicycle Tire Pressure Calculator',
	'methodology.html': 'How and why this calculator works',
	'privacy.html': 'Privacy policy'
};
const INDONESIAN_MARKERS = [
	'Kalkulator Tekanan Ban Sepeda',
	'Alasan menggunakan kalkulator ini',
	'Ringkasnya'
];
const EXPECTED_CONTENT = {
	'index.html': [],
	'methodology.html': ['What pressure fits the load', 'SILCA, Tire Pressure Calculator Explained'],
	'privacy.html': ['No account or sign in is needed.', 'mailto:taufik@hidayat.dev']
};

function fail(message) {
	failures.push(message);
}

function mustExist(path) {
	if (!existsSync(join(build, path))) fail('missing build file: ' + path);
}

function read(path) {
	return readFileSync(join(build, path), 'utf8');
}

function pngSize(path) {
	const bytes = readFileSync(join(build, path));
	if (bytes.subarray(1, 4).toString() !== 'PNG') {
		fail(path + ' is not a PNG');
		return null;
	}
	return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

for (const file of [
	...PAGES,
	'sw.js',
	'manifest.webmanifest',
	'favicon.svg',
	'icons/apple-touch-icon.png',
	'icons/icon-192.png',
	'icons/icon-512.png',
	'icons/icon-maskable-512.png'
]) {
	mustExist(file);
}

const manifest = JSON.parse(read('manifest.webmanifest'));
if (manifest.start_url !== './') fail('manifest start_url must be "./"');
if (manifest.icons.length !== 3) fail('manifest must list three icons');
for (const icon of manifest.icons) {
	const size = pngSize(icon.src);
	const expected = parseInt(icon.sizes, 10);
	if (size && (size[0] !== expected || size[1] !== expected)) {
		fail(icon.src + ' has the wrong pixel size');
	}
}

for (const page of PAGES) {
	const html = read(page);

	if (html.includes('assets/scripts/') || html.includes('assets/styles/')) {
		fail(page + ' still references the old asset folders');
	}
	if (!html.includes('rel="manifest"') || !html.includes('manifest.webmanifest')) {
		fail(page + ' is missing the web manifest link');
	}
	if (!html.includes('id="theme-color"')) {
		fail(page + ' is missing the theme color meta tag');
	}
	if (!html.includes('<html lang="en">')) {
		fail(page + ' must have an English prerendered language');
	}
	if (!html.includes('<title>' + EXPECTED_TITLES[page] + '</title>')) {
		fail(page + ' is missing its English prerendered title');
	}
	if (html.includes('static.cloudflareinsights.com')) {
		fail(page + ' still loads Cloudflare Web Analytics');
	}
	for (const content of EXPECTED_CONTENT[page]) {
		if (!html.includes(content)) fail(page + ' is missing prerendered content: ' + content);
	}
	if (!html.includes('apple-touch-icon')) {
		fail(page + ' is missing the apple touch icon');
	}

	for (const href of EXPECTED_NAV[page]) {
		if (!html.includes('href="' + href + '"')) {
			fail(page + ' is missing the navigation link ' + href);
		}
	}

	const refs = Array.from(html.matchAll(/(?:href|src)="([^"]+)"/g), (match) => match[1]);
	for (const ref of refs) {
		if (
			ref.startsWith('#') ||
			ref.startsWith('data:') ||
			ref.startsWith('mailto:') ||
			ref.startsWith('tel:')
		) {
			continue;
		}

		const url = new URL(ref, 'https://example.test' + PAGE_URLS[page]);
		if (url.origin !== 'https://example.test') continue;

		let path = url.pathname.slice(1);
		if (PAGE_FILES[path]) {
			path = PAGE_FILES[path];
		} else if (path.endsWith('/')) {
			path += 'index.html';
		} else if (!path.includes('.') && existsSync(join(build, path + '.html'))) {
			path += '.html';
		}

		if (!existsSync(join(build, path))) {
			fail(page + ' links to missing file ' + ref);
		}
	}
}

const sw = read('sw.js');
const chunkDirectory = join(build, '_app', 'immutable', 'chunks');
const chunkFiles = readdirSync(chunkDirectory)
	.filter((file) => file.endsWith('.js'))
	.map((file) => ({ file, text: readFileSync(join(chunkDirectory, file), 'utf8') }));
for (const marker of INDONESIAN_MARKERS) {
	const chunk = chunkFiles.find((file) => file.text.includes(marker));
	if (!chunk) {
		fail('missing Indonesian catalog content: ' + marker);
		continue;
	}
	const path = '_app/immutable/chunks/' + chunk.file;
	if (!sw.includes(path)) fail('sw.js does not precache ' + path);
}

for (const entry of ['./', 'methodology', 'privacy']) {
	if (!sw.includes(entry)) {
		fail('sw.js does not precache ' + entry);
	}
}

if (failures.length > 0) {
	console.error('Build checks failed:');
	for (const failure of failures) console.error(' - ' + failure);
	process.exit(1);
}

console.log(
	'Build checks passed: ' +
		PAGES.length +
		' English pages, Indonesian catalogs, manifest, icons, offline entries, and local links.'
);
