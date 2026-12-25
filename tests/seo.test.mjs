import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {parse, parseFragment} from 'parse5';
import {walk} from '../src/localization.mjs';
import {serializeStructuredData} from '../src/seo.mjs';
import {locales} from '../public/assets/locales.js';

const base = 'https://toma-oshikatsubu.pages.dev';
const pages = ['index.html', 'start/index.html', 'start/story/index.html', 'start/history/index.html', 'start/music/index.html', 'live/index.html', 'words/index.html', 'videos/index.html', 'schedule/index.html', 'club/index.html', 'tomabox/index.html', 'about/index.html', 'feedback/index.html', 'privacy/index.html', 'club/tomochan/index.html', 'schedule/toma-relay/index.html'];
const attribute = (node, name) => node.attrs?.find(item => item.name === name)?.value;
const textContent = node => node.nodeName === '#text' ? node.value : (node.childNodes || []).map(textContent).join('');
async function readPage(prefix, file) {
  const html = await fs.readFile(new URL('../dist' + prefix + '/' + file, import.meta.url), 'utf8');
  const result = {graphs: [], verification: []};
  walk(parse(html), node => {
    if (node.tagName === 'meta' && attribute(node, 'name') === 'google-site-verification') {
      assert.equal(node.parentNode.tagName, 'head');
      result.verification.push(attribute(node, 'content'));
    }
    if (node.tagName === 'script' && attribute(node, 'type') === 'application/ld+json') result.graphs.push(JSON.parse(textContent(node)));
    if (node.tagName === 'title') result.title = textContent(node);
    if (attribute(node, 'name') === 'description') result.description = attribute(node, 'content');
    if (attribute(node, 'rel') === 'canonical') result.canonical = attribute(node, 'href');
    if (attribute(node, 'property') === 'og:title') result.ogTitle = attribute(node, 'content');
    if (attribute(node, 'name') === 'twitter:title') result.twitterTitle = attribute(node, 'content');
    if (attribute(node, 'property') === 'og:site_name') result.siteName = attribute(node, 'content');
    if (attribute(node, 'class') === 'site-note') result.communityDescription = textContent(node);
  });
  return result;
}

test('Search Console verification is present once in each static homepage head only', async () => {
  const site = JSON.parse(await fs.readFile(new URL('../content/site.json', import.meta.url), 'utf8'));
  assert.match(site.googleSiteVerification, /^[A-Za-z0-9_-]+$/);
  for (const {prefix} of locales) for (const file of [...pages, '404.html']) {
    const page = await readPage(prefix, file);
    assert.deepEqual(page.verification, file === 'index.html' ? [site.googleSiteVerification] : [], prefix + '/' + file);
  }
});

test('every language has matching visible metadata and a distinct fan publisher and artist', async () => {
  for (const {code, prefix} of locales) for (const file of pages) {
    const page = await readPage(prefix, file);
    assert.equal(page.graphs.length, 1, code + ' ' + file);
    const data = page.graphs[0];
    assert.equal(data['@context'], 'https://schema.org');
    const graph = data['@graph'];
    const publisher = graph.find(item => item['@type'] === 'Organization');
    const artist = graph.find(item => item['@type'] === 'Person');
    const website = graph.find(item => item['@type'] === 'WebSite');
    const webpage = graph.find(item => item['@id'] === page.canonical + '#webpage');
    assert.equal(artist.name, '總水とおま');
    assert.equal(artist.url, 'https://source-toma.earth/profile');
    assert.ok(artist.alternateName.includes('Toma Source'));
    assert.notEqual(artist['@id'], publisher['@id']);
    assert.equal(publisher.name, page.siteName);
    assert.equal(publisher.description, page.communityDescription);
    assert.equal(website.name, page.siteName);
    assert.equal(website.url, base + '/');
    assert.equal(website.publisher['@id'], publisher['@id']);
    assert.equal(webpage.publisher['@id'], publisher['@id']);
    assert.equal(webpage.isPartOf['@id'], website['@id']);
    assert.equal(webpage.url, page.canonical);
    assert.equal(webpage.name, page.title);
    assert.equal(webpage.description, page.description);
    assert.equal(webpage.inLanguage, code);
    assert.equal(page.title, page.ogTitle);
    assert.equal(page.title, page.twitterTitle);
    assert.ok(!JSON.stringify(data).includes('localhost'));
  }
});

test('main Japanese pages have descriptive, unique titles containing the artist name', async () => {
  const titles = [];
  for (const file of pages.filter(file => !['about/index.html', 'feedback/index.html', 'privacy/index.html', 'club/tomochan/index.html'].includes(file))) {
    const {title} = await readPage('', file);
    assert.match(title, /總水とおま/);
    titles.push(title);
  }
  assert.equal(new Set(titles).size, titles.length);
  assert.match(titles[0], /非公式/);
});

test('404 pages do not claim to describe an indexable content page', async () => {
  for (const {prefix} of locales) assert.equal((await readPage(prefix, '404.html')).graphs.length, 0);
});

test('structured data cannot close its script element or inject markup', () => {
  const source = {name: '</script><img src=x onerror=alert(1)> & \u2028\u2029'};
  const serialized = serializeStructuredData(source);
  assert.ok(!serialized.includes('<'));
  const fragment = parseFragment(`<script type="application/ld+json">${serialized}</script>`);
  assert.equal(fragment.childNodes.length, 1);
  assert.deepEqual(JSON.parse(textContent(fragment.childNodes[0])), source);
});
