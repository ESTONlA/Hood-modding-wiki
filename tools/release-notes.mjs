import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const versionPattern = /^\d+\.\d+\.\d+$/;
const escape = text => String(text).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const releaseId = version => 'v' + version.replaceAll('.', '-');

export async function readReleases() {
  const [history, project] = await Promise.all([
    readFile(path.join(root, 'assets/data/wiki-releases.json'), 'utf8').then(JSON.parse),
    readFile(path.join(root, 'package.json'), 'utf8').then(JSON.parse),
  ]);
  if (!Array.isArray(history) || history.length === 0 || history[0].version !== project.version) {
    throw Error('The latest changelog entry must match package.json');
  }
  const versions = new Set();
  for (const release of history) {
    if (!versionPattern.test(release.version) || versions.has(release.version) || !release.title?.trim() ||
        !release.summary?.trim() || !Array.isArray(release.sections) || !release.sections.length) {
      throw Error(`Invalid or duplicate wiki release: ${release.version}`);
    }
    versions.add(release.version);
    for (const section of release.sections) {
      if (!section.title?.trim() || !section.entries?.length || section.entries.some(entry =>
        !entry.text?.trim() || /[\r\n]/.test(entry.text) ||
        [entry.detail, entry.discord].some(value => value !== undefined &&
          (typeof value !== 'string' || !value.trim() || /[\r\n]/.test(value))) ||
        (entry.href && !/^[a-z0-9-]+\.html(?:#[a-z0-9-_]+)?$/.test(entry.href)))) {
        throw Error(`Invalid release entry: ${release.version}`);
      }
    }
  }
  return history;
}

export function renderHistory(history) {
  const outline = `<nav class="release-index" aria-label="Wiki versions">${history.map(release =>
    `<a href="#${releaseId(release.version)}">v${release.version}</a>`).join('')}</nav>`;
  const releases = history.map((release, index) => {
    const id = releaseId(release.version);
    const sections = release.sections.map((section, sectionIndex) => {
      const entries = section.entries.map(entry => {
        const label = entry.href
          ? `<a href="${escape(entry.href)}">${escape(entry.text)}</a>`
          : escape(entry.text);
        const detail = entry.detail ? `<p class="release-detail">${escape(entry.detail)}</p>` : '';
        return `<li><strong>${label}</strong>${detail}</li>`;
      }).join('\n');
      return `<h3 id="${id}-${sectionIndex + 1}">${escape(section.title)}</h3>\n<ul>\n${entries}\n</ul>`;
    }).join('\n');
    return `<section class="wiki-release">
<h2 id="${id}">v${release.version} · ${escape(release.title)}</h2>
${index === 0 ? '<p class="release-latest">Latest wiki update</p>' : ''}
<p>${escape(release.summary)}</p>
${sections}
</section>`;
  }).join('\n');
  return outline + '\n' + releases;
}

export function renderDiscord(release) {
  const blocks = release.sections.map(section =>
    `**${section.title}**\n${section.entries.map(entry => '- ' + (entry.discord || entry.text)).join('\n')}`);
  return [`## HOOD Modding Wiki v${release.version}`, release.summary, ...blocks].join('\n\n') + '\n';
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv.includes('--discord')) {
    throw Error('Use --discord to print the latest announcement');
  }
  process.stdout.write(renderDiscord((await readReleases())[0]));
}
