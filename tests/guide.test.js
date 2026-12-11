'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const docsDir = path.join(root, 'docs');
const siteDir = path.join(root, 'site');
const siteDocsDir = path.join(siteDir, 'docs');

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

function listFiles(dir, extension) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
    .map((entry) => path.join(dir, entry.name))
    .sort();
}

function walk(dir, extensions) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function localLinksInMarkdown(text) {
  const links = [];
  const pattern = /\[[^\]]*\]\(([^)\s]+)\)/g;
  let match;
  while ((match = pattern.exec(text)) !== null) links.push(match[1]);
  return links;
}

function localLinksInHtml(text) {
  const links = [];
  const pattern = /(?:href|src)="([^"]+)"/g;
  let match;
  while ((match = pattern.exec(text)) !== null) links.push(match[1]);
  return links;
}

function isExternal(href) {
  return (
    /^(?:https?:|mailto:|tel:|#|javascript:|data:|\/\/)/i.test(href) ||
    href === ''
  );
}

function resolveLink(baseDir, href) {
  const withoutHash = href.split('#')[0].split('?')[0];
  if (!withoutHash) return null;
  return path.resolve(baseDir, withoutHash);
}

test('idea gate is complete and says BUILD', () => {
  const idea = read('idea.md');
  const lines = idea.split('\n').filter((line) => line.trim());
  const labels = ['Problem:', 'Who:', 'Today:', 'Alternatives:', 'Why this wins:'];
  for (const label of labels) {
    const line = lines.find((candidate) => candidate.startsWith(label));
    assert.ok(line, `idea.md is missing ${label}`);
    assert.ok(
      line.length > label.length + 25,
      `${label} needs a concrete explanation, not a short label`
    );
  }
  assert.equal(lines[lines.length - 1].trim(), 'VERDICT: BUILD');
});

test('LICENSE is MIT with the exact required copyright line', () => {
  const license = read('LICENSE');
  assert.ok(license.startsWith('MIT License'));
  assert.ok(license.includes('Copyright (c) 2026 Asdale Dynamics, LLC'));
  assert.ok(license.includes('Permission is hereby granted, free of charge'));
  assert.ok(license.includes('THE SOFTWARE IS PROVIDED "AS IS"'));
});

test('README has a Usage section with copy-paste commands and credit', () => {
  const readme = read('README.md');
  assert.match(readme, /^## Usage$/m);
  assert.ok(readme.includes('npm test'));
  assert.ok(readme.includes('npm run build'));
  assert.ok(readme.includes('npm run serve'));
  assert.ok(readme.includes('Asdale Dynamics, LLC'));
  assert.ok(readme.includes('[LICENSE](LICENSE)'));
  const scripts = JSON.parse(read('package.json')).scripts;
  assert.ok(scripts.test);
  assert.ok(scripts.build);
  assert.ok(scripts.serve);
});

test('manual has enough substantive chapters', () => {
  const files = listFiles(docsDir, '.md');
  assert.ok(files.length >= 9, 'expected at least nine Markdown chapters');
  const counts = files.map((file) => wordCount(fs.readFileSync(file, 'utf8')));
  const longChapters = counts.filter((count) => count >= 3000);
  assert.ok(
    longChapters.length >= 3,
    `expected at least three chapters with 3000+ words, found ${longChapters.length}`
  );
  const total = counts.reduce((sum, count) => sum + count, 0);
  assert.ok(total >= 20000, `expected 20000+ total words, found ${total}`);
});

test('every local Markdown link resolves', () => {
  const files = walk(root, ['.md']);
  const missing = [];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const href of localLinksInMarkdown(text)) {
      if (isExternal(href)) continue;
      const target = resolveLink(path.dirname(file), href);
      if (target && !fs.existsSync(target)) {
        missing.push(`${path.relative(root, file)} -> ${href}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});

test('every local HTML link, stylesheet, and asset resolves', () => {
  const files = walk(siteDir, ['.html']);
  assert.ok(files.length >= 15, 'expected the site plus chapters and printables');
  const missing = [];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const href of localLinksInHtml(text)) {
      if (isExternal(href)) continue;
      const target = resolveLink(path.dirname(file), href);
      if (target && !fs.existsSync(target)) {
        missing.push(`${path.relative(root, file)} -> ${href}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});

test('generated chapter pages are complete', () => {
  const docs = listFiles(docsDir, '.md');
  for (const file of docs) {
    const slug = path.basename(file, '.md');
    const generated = path.join(siteDocsDir, `${slug}.html`);
    assert.ok(fs.existsSync(generated), `missing generated page for ${slug}`);
    const html = fs.readFileSync(generated, 'utf8');
    assert.match(html, /^<!doctype html>/i);
    assert.ok(html.includes('lang="en"'));
    assert.ok(html.includes('name="viewport"'));
    assert.ok(html.includes('name="description"'));
    assert.ok(html.includes('styles.css'));
    assert.match(html, /<title>.+<\/title>/);
    assert.match(html, /<h1>.+<\/h1>/);
  }
  assert.ok(fs.existsSync(path.join(siteDocsDir, 'index.html')));
});

test('printable planning pages contain the required fields', () => {
  const roster = read('site/printables/roster.html');
  assert.ok(roster.includes('Roster and Progress'));
  assert.ok(roster.includes('Medical info on file'));
  assert.ok(roster.includes('Official record updated'));
  assert.ok(roster.includes('first name or initials'));

  const trip = read('site/printables/trip-checklist.html');
  assert.ok(trip.includes('Six-week timeline'));
  assert.ok(trip.includes('Emergency plan'));
  assert.ok(trip.includes('Day-of headcount log'));
  assert.ok(trip.includes('Two-deep leadership'));

  const meeting = read('site/printables/meeting-plan.html');
  assert.ok(meeting.includes('Minute-by-minute'));
  assert.ok(meeting.includes('Safety and inclusion check'));

  const drill = read('site/printables/drill-plan.html');
  assert.ok(drill.includes('No-overclaim note'));
  assert.ok(drill.includes('Debrief'));

  const printCss = read('site/print.css');
  assert.ok(printCss.includes('@media print'));
  assert.ok(printCss.includes('display: none !important'));
});

test('there are no unfinished markers or draft filler', () => {
  const banned = [
    new RegExp(`\\b${'TO'}${'DO'}\\b`),
    new RegExp(`\\b${'FIX'}${'ME'}\\b`),
    new RegExp(['lorem', 'ipsum'].join(' '), 'i'),
    new RegExp(['coming', 'soon'].join(' '), 'i'),
    new RegExp(`\\b${'TB'}${'D'}\\b`),
    new RegExp(`place${'holder'}`, 'i')
  ];
  const files = walk(root, ['.md', '.html', '.css', '.js', '.json']);
  const hits = [];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const pattern of banned) {
      if (pattern.test(text)) hits.push(`${path.relative(root, file)} -> ${pattern}`);
    }
  }
  assert.deepEqual(hits, []);
});

test('no secrets or workflow files are present', () => {
  const patterns = [
    /sk-[A-Za-z0-9]{20,}/,
    /AIza[0-9A-Za-z_-]{30,}/,
    /ghp_[A-Za-z0-9]{30,}/,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/
  ];
  const files = walk(root, ['.md', '.html', '.css', '.js', '.json', '.txt', '.yml', '.yaml']);
  const hits = [];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const pattern of patterns) {
      if (pattern.test(text)) hits.push(`${path.relative(root, file)} -> secret pattern`);
    }
  }
  assert.deepEqual(hits, []);
  assert.equal(fs.existsSync(path.join(root, '.github', 'workflows')), false);
});

test('site does not depend on external assets', () => {
  const files = walk(siteDir, ['.html']);
  const external = [];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    if (/<script[^>]+src="https?:/i.test(text)) external.push(`${file} script`);
    if (/<link[^>]+href="https?:\/\//i.test(text)) external.push(`${file} stylesheet`);
    if (/<img[^>]+src="https?:\/\//i.test(text)) external.push(`${file} image`);
  }
  assert.deepEqual(external, []);
  const css = read('site/styles.css');
  assert.ok(!/@import\s+url\(\s*['"]?https?:/i.test(css));
});
