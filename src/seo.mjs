import {parseFragment} from 'parse5';
import {localizedPath} from '../public/assets/locale-core.js';

const searchTitles = {
  home: '總水とおまの非公式ファンサイト',
  start: '總水とおまとは？音楽と活動のはじめてガイド',
  'start/story': '總水とおまのイシュタールの物語｜全26話の読み順とブログ案内',
  'start/history': '總水とおまの過去のライブ年表｜2022年〜2026年の主な公演',
  'start/music': '總水とおまの音楽作品一覧｜収録曲と配信先',
  live: '總水とおまのライブの楽しみ方',
  words: '總水とおまのことば・用語集',
  videos: '總水とおまファンのYouTube案内',
  schedule: '總水とおまのライブ・配信予定',
  club: '總水とおまの非公式ファンコミュニティ・入部案内',
  tomabox: '總水とおま公式ファンクラブ TOMA BOXの紹介',
  'schedule/toma-relay': 'TOMA楽しかったリレー｜總水とおま WHITEBURN 5の感想をつなごう'
};

export const searchPageTitle = (key, title, siteName) => `${searchTitles[key] || title}｜${siteName}`;

// JSON-LD is data, not executable JavaScript. Escape HTML delimiters so text can
// never close the script element, even if a future title contains HTML syntax.
export const serializeStructuredData = value => JSON.stringify(value)
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const attribute = (node, name) => node.attrs?.find(item => item.name === name)?.value;
const textContent = node => node.nodeName === '#text' ? node.value : (node.childNodes || []).map(textContent).join('');
const visit = (node, callback) => {
  callback(node);
  for (const child of node.childNodes || []) visit(child, callback);
};

// Read the finished, localized HTML to keep schema titles, descriptions and URLs
// consistent with what readers actually see. No external request is required.
export function addSearchMetadata(doc, {base, path, language}) {
  if (!base || path === '/404.html') return;
  let head, title, description, siteName, communityDescription, key;
  visit(doc, node => {
    if (node.tagName === 'head') head = node;
    if (node.tagName === 'title') title = textContent(node);
    if (node.tagName === 'meta' && attribute(node, 'name') === 'description') description = attribute(node, 'content');
    if (node.tagName === 'meta' && attribute(node, 'property') === 'og:site_name') siteName = attribute(node, 'content');
    if (node.tagName === 'body') key = attribute(node, 'data-page');
    if (attribute(node, 'class')?.split(/\s+/).includes('site-note')) communityDescription = textContent(node).trim();
  });
  if (!head || !title || !siteName || !communityDescription) return;
  const origin = base.replace(/\/$/, '');
  const url = origin + localizedPath(path, language);
  const publisherId = origin + '/#community';
  const websiteId = origin + '/#website';
  const artistId = 'https://source-toma.earth/profile#person';
  const guides = ['start/story', 'start/history', 'start/music'];
  const artistPages = [...guides, 'home', 'start', 'live', 'words', 'videos', 'schedule', 'tomabox', 'schedule/toma-relay'];
  const pageType = [...guides, 'home', 'words', 'videos', 'schedule'].includes(key) ? 'CollectionPage' : ['start', 'club', 'tomabox', 'about'].includes(key) ? 'AboutPage' : 'WebPage';
  const graph = [
    {
      '@type': 'Organization', '@id': publisherId,
      name: siteName, url: origin + localizedPath('/club/', language),
      description: communityDescription
    },
    {
      '@type': 'Person', '@id': artistId, name: '總水とおま',
      alternateName: ['そうす とおま', 'Toma Source'],
      url: 'https://source-toma.earth/profile',
      sameAs: ['https://www.youtube.com/@TomaSource', 'https://ameblo.jp/tomasource/']
    },
    {
      '@type': 'WebSite', '@id': websiteId, name: siteName,
      url: origin + '/', inLanguage: ['ja', 'en', 'zh-Hans', 'zh-Hant'],
      publisher: {'@id': publisherId}, about: {'@id': artistId}
    },
    {
      '@type': pageType, '@id': url + '#webpage', url,
      name: title, description, inLanguage: language,
      isPartOf: {'@id': websiteId}, publisher: {'@id': publisherId},
      ...(artistPages.includes(key) ? {about: {'@id': artistId}} : ['club', 'about'].includes(key) ? {about: {'@id': publisherId}} : {})
    }
  ];
  const fragment = parseFragment(`<script type="application/ld+json">${serializeStructuredData({'@context': 'https://schema.org', '@graph': graph})}</script>`);
  for (const node of fragment.childNodes) { node.parentNode = head; head.childNodes.push(node); }
}
