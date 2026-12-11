'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { render, escapeHtml, plainText, wordCount } = require('./lib/markdown');

const root = path.resolve(__dirname, '..');
const docsDir = path.join(root, 'docs');
const siteDir = path.join(root, 'site');
const siteDocsDir = path.join(siteDir, 'docs');

function readDocs() {
  return fs
    .readdirSync(docsDir)
    .filter((name) => name.endsWith('.md'))
    .sort()
    .map((name) => {
      const filename = path.join(docsDir, name);
      const markdown = fs.readFileSync(filename, 'utf8');
      const titleMatch = markdown.match(/^#\s+(.+)$/m);
      const rawTitle = titleMatch ? titleMatch[1].trim() : name.replace(/\.md$/, '');
      const title = plainText(render(rawTitle));
      const bodyMarkdown = titleMatch
        ? markdown.replace(/^#\s+.+(\n|$)/, '')
        : markdown;
      const slug = name.replace(/\.md$/, '');
      return {
        name,
        slug,
        title,
        markdown,
        bodyMarkdown,
        words: wordCount(markdown)
      };
    });
}

function rewriteHref(href) {
  if (/^(https?:|mailto:|tel:|#)/i.test(href)) return href;
  const hashIndex = href.indexOf('#');
  const pathPart = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : href.slice(hashIndex);
  if (!pathPart) return href;

  let target = path.resolve(docsDir, pathPart);
  if (target.endsWith('.md')) {
    target = `${target.slice(0, -3)}.html`;
  }

  let destination;
  if (target === docsDir || target.startsWith(`${docsDir}${path.sep}`)) {
    destination = path.join(siteDocsDir, path.relative(docsDir, target));
  } else {
    destination = target;
  }

  let relative = path.relative(siteDocsDir, destination).split(path.sep).join('/');
  if (!relative) relative = '.';
  if (!relative.startsWith('.')) relative = `./${relative}`;
  return relative + hash;
}

function tocFor(body) {
  const entries = [];
  const headingPattern = /<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g;
  let match;
  while ((match = headingPattern.exec(body)) !== null) {
    entries.push({ id: match[1], label: plainText(match[2]) });
  }
  if (entries.length < 2) return '';
  const items = entries
    .map((entry) => `        <li><a href="#${escapeHtml(entry.id)}">${escapeHtml(entry.label)}</a></li>`)
    .join('\n');
  return `      <aside class="toc" aria-labelledby="toc-title">
        <h2 id="toc-title">On this page</h2>
        <ol>
${items}
        </ol>
      </aside>`;
}

function snippetFor(body) {
  const match = body.match(/<p>([\s\S]*?)<\/p>/);
  if (!match) return '';
  const text = plainText(match[1]);
  return text.length > 170 ? `${text.slice(0, 167).trimEnd()}...` : text;
}

function shell({ title, description, body, navCurrent, extraHead = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | Scout &amp; Youth Group AI Guide</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../print.css" media="print">
  ${extraHead}
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="../index.html"><span class="brand-mark" aria-hidden="true">✦</span> Scout AI Guide</a>
      <nav aria-label="Main">
        <a href="../index.html">Home</a>
        <a href="index.html"${navCurrent === 'manual' ? ' aria-current="page"' : ''}>Manual</a>
        <a href="../printables/index.html">Printables</a>
        <a href="08-sources-and-verification.html"${navCurrent === 'sources' ? ' aria-current="page"' : ''}>Sources</a>
      </nav>
    </div>
  </header>
  <main id="main" class="wrap page">
${body}
  </main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <p><strong>Plain-English help for the adults who show up.</strong> A free manual from Asdale Dynamics, LLC.</p>
      <p>Education only. Official council, charter-organization, and youth-safety guidance always wins. <a href="../../LICENSE">MIT license</a>.</p>
    </div>
  </footer>
</body>
</html>
`;
}

function build() {
  fs.mkdirSync(siteDocsDir, { recursive: true });
  const docs = readDocs();
  const pages = [];

  docs.forEach((doc, index) => {
    const bodyHtml = render(doc.bodyMarkdown, { transformHref: rewriteHref });
    const toc = tocFor(bodyHtml);
    const previous = docs[index - 1];
    const next = docs[index + 1];
    const pagerParts = [];
    if (previous) {
      pagerParts.push(
        `<a class="pager-link" href="./${previous.slug}.html"><span>Previous</span>${escapeHtml(previous.title)}</a>`
      );
    }
    if (next) {
      pagerParts.push(
        `<a class="pager-link pager-next" href="./${next.slug}.html"><span>Next</span>${escapeHtml(next.title)}</a>`
      );
    }

    const meta = `Part ${index + 1} of ${docs.length} · ${doc.words.toLocaleString('en-US')} words`;
    const pageBody = `    <p class="eyebrow">${escapeHtml(meta)}</p>
    <h1>${escapeHtml(doc.title)}</h1>
    <div class="page-grid${toc ? '' : ' page-grid-single'}">
      <article class="prose">
${bodyHtml}
      </article>
${toc}
    </div>
    <nav class="pager" aria-label="Section navigation">
      ${pagerParts.join('\n      ')}
    </nav>`;

    const html = shell({
      title: doc.title,
      description: snippetFor(bodyHtml) || 'A safety-first, plain-English chapter for volunteer youth leaders.',
      body: pageBody,
      navCurrent: doc.slug.startsWith('08-') ? 'sources' : 'manual'
    });

    fs.writeFileSync(path.join(siteDocsDir, `${doc.slug}.html`), html);
    pages.push({ ...doc, bodyHtml });
  });

  const cards = pages
    .map(
      (page) => `        <li class="chapter-card">
          <p class="chapter-number">Chapter ${pages.indexOf(page) + 1}</p>
          <h2><a href="./${page.slug}.html">${escapeHtml(page.title)}</a></h2>
          <p>${escapeHtml(snippetFor(page.bodyHtml))}</p>
          <p class="chapter-meta">${page.words.toLocaleString('en-US')} words</p>
        </li>`
    )
    .join('\n');

  const indexBody = `    <p class="eyebrow">The manual</p>
    <h1>Start with the meeting you have this week</h1>
    <p class="lede">Nine short chapters, written for a tired volunteer with a printer and a phone. Read the first chapter, then jump to the job in front of you.</p>
    <ul class="chapter-grid">
${cards}
    </ul>
    <div class="callout">
      <h2>Safety promise</h2>
      <p>This manual is education, not medical or legal advice. Nothing here replaces your council's training, the Guide to Safe Scouting, Girl Scouts Safety Activity Checkpoints, or a qualified medical professional. When a document and a chatbot disagree, the document wins.</p>
    </div>`;

  fs.writeFileSync(
    path.join(siteDocsDir, 'index.html'),
    shell({
      title: 'Manual',
      description: 'Nine plain-English chapters on using AI safely for meetings, badges, trips, parent updates, and drills.',
      body: indexBody,
      navCurrent: 'manual'
    })
  );

  console.log(`Built ${pages.length} chapter pages and the manual index in site/docs/.`);
}

build();
