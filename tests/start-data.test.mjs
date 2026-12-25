import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {locales} from '../public/assets/locales.js';
import {analyticsDom} from './support/analytics-dom.mjs';

const read = async name => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), 'utf8'));
const [stories, concerts, works] = await Promise.all(['ishtar-story', 'live-history', 'music-works'].map(read));

function checkDates(entries, newestFirst = false) {
  const dates = entries.map(({date}) => date);
  for (const date of dates) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(date).toISOString().slice(0, 10), date);
  }
  const ordered = [...dates].sort();
  assert.deepEqual(dates, newestFirst ? ordered.reverse() : ordered);
}

function unique(values) {
  assert.equal(new Set(values).size, values.length);
}

test('story chapters follow publication order and link to distinct posts by Toma', () => {
  assert.deepEqual(stories.map(s => s.id), ['mission', 'new-chapter', 'new-life']);
  assert.deepEqual(stories.map(s => s.episodes.length), [8, 9, 9]);
  const episodes = stories.flatMap(s => s.episodes);
  checkDates(episodes);
  unique(episodes.map(e => e.url));
  for (const episode of episodes) {
    assert.ok(episode.title.trim());
    assert.match(episode.url, /^https:\/\/ameblo\.jp\/tomasource\/entry-\d+\.html$/);
  }
  const chapter = stories.find(s => s.id === 'new-chapter');
  assert.equal(chapter.episodes.filter(e => e.extra).length, 2);
});

test('new-life stories cover the nine tracks of 響新共命 in their own reading order', () => {
  const episodes = stories.find(s => s.id === 'new-life').episodes;
  const {tracks} = works.find(w => w.id === 'kyoushin');
  assert.equal(tracks.length, 9);
  unique(tracks);
  for (const episode of episodes) assert.deepEqual(episode.songs, [episode.title]);
  assert.deepEqual(new Set(episodes.map(e => e.title)), new Set(tracks));
});

test('music works have stable anchors, project filters and distinct distribution links', () => {
  checkDates(works, true);
  unique(works.map(w => w.id));
  unique(works.map(w => w.url));
  for (const work of works) {
    assert.match(work.id, /^[a-z][a-z0-9-]*$/);
    assert.ok(['ishtar', 'emerald', 'shinshoku', 'kamimusuhi'].includes(work.project));
    assert.ok(work.title.trim() && work.artist.trim());
    assert.ok(work.tracks.length && work.tracks.every(track => track.trim()));
    assert.match(work.url, /^https:\/\/linkco\.re\/[A-Za-z0-9]+(?:\?lang=ja)?$/);
  }
});

test('concerts fit the timeline years and filters, with separate shows on the same day allowed', () => {
  checkDates(concerts);
  unique(concerts.map(c => [c.date, c.title, c.venue].join('|')));
  unique(concerts.filter(c => c.videoId).map(c => c.videoId));
  assert.deepEqual([...new Set(concerts.map(c => c.date.slice(0, 4)))], ['2022', '2023', '2024', '2025', '2026']);
  for (const concert of concerts) {
    assert.ok(['toma', 'acoustic', 'kamimusuhi', 'kamigoto', 'emerald', 'eureka'].includes(concert.kind));
    assert.ok(concert.title.trim() && concert.place.trim() && concert.venue.trim());
    if ('videoId' in concert) assert.match(concert.videoId, /^[A-Za-z0-9_-]{11}$/);
    assert.match(concert.url, /^https:\/\/ameblo\.jp\/(?:tomasource|tomastaff)\/entry-\d+\.html$/);
  }
  const osaka = concerts.filter(c => c.date === '2025-10-11');
  assert.equal(osaka.length, 1, 'the osaka-2025 story link needs a single target');
  assert.equal(osaka[0].place, '大阪');
  assert.equal(osaka[0].videoId, 'Wn4g3jd9D8c');
  assert.match(osaka[0].title, /響新共命/);
});

test('all guide entries and cross-links are present in static HTML in each language', async () => {
  const {links} = await read('site');
  for (const {prefix} of locales) {
    const base = prefix + '/start/';
    const [intro, story, history, music] = await Promise.all(['','story/','history/','music/'].map(path =>
      readFile(new URL('../dist'+base+path+'index.html', import.meta.url), 'utf8')));
    for (const section of ['story','history','music']) assert.ok(intro.includes(`href="${base}${section}/"`));
    for (const page of [intro, music]) {
      const main = page.split('<main')[1].split('</main>')[0];
      assert.ok(main.includes(`href="${links.otoMikuji}"`));
    }
    for (const series of stories) {
      assert.ok(intro.includes(`href="${series.episodes[0].url}"`));
      for (const episode of series.episodes) assert.ok(story.includes(`href="${episode.url}"`));
    }
    assert.ok(story.includes(`href="${base}history/#osaka-2025"`));
    assert.ok(story.includes(`href="${base}music/#kyoushin"`));
    assert.equal(history.match(/<li data-entry=/g).length, concerts.length);
    for (const show of concerts) {
      assert.ok(history.includes(`href="${show.url}"`));
      if (show.videoId) assert.ok(history.includes(`href="https://www.youtube.com/watch?v=${show.videoId}"`));
    }
    for (const work of works) assert.ok(music.includes(`href="${work.url}"`));
    for (const episode of stories.find(s=>s.id==='new-life').episodes) assert.ok(music.includes(`href="${episode.url}"`));
  }
});

const guideDom = async path => analyticsDom(await readFile(new URL('../dist' + path + 'index.html', import.meta.url), 'utf8'));
const href = node => node.getAttribute('href');
const watch = id => 'https://www.youtube.com/watch?v=' + id;

test('six world cards open labelled dialogs and keep a local glossary fallback in every language', async () => {
  const ids = ['ishtar', 'kamimusuhi', 'emerald', 'kamigoto', 'keu', 'tenmarche-talk'];
  for (const {prefix} of locales) {
    const nodes = await guideDom(prefix + '/start/');
    assert.ok(nodes.some(n => n.closest('.story-media-link') && href(n) === prefix + '/start/story/#story-media'));
    const cards = nodes.filter(n => n.tagName === 'a' && n.closest('.world-card'));
    const dialogs = nodes.filter(n => n.tagName === 'dialog' && n.closest('.world-dialog'));
    assert.equal(cards.length, ids.length);
    assert.equal(dialogs.length, ids.length);
    for (const id of ids) {
      const glossary = prefix + '/words/#' + id;
      const card = cards.find(n => href(n) === glossary);
      assert.ok(card, glossary);
      assert.equal(card.getAttribute('aria-haspopup'), 'dialog');
      const dialog = dialogs.find(n => n.getAttribute('id') === card.getAttribute('aria-controls'));
      assert.ok(dialog, glossary);
      const inside = nodes.filter(n => n.closest('dialog') === dialog);
      assert.ok(inside.some(n => n.tagName === 'h2' && n.hasAttribute('id') &&
        n.getAttribute('id') === dialog.getAttribute('aria-labelledby')));
      assert.ok(inside.some(n => n.tagName === 'button' && n.closest('form')?.getAttribute('method') === 'dialog'));
      const paths = inside.filter(n => n.tagName === 'a').map(href);
      assert.ok(paths.includes(glossary));
      assert.ok(paths.some(path => /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(path)));
      if (id === 'ishtar') assert.ok(paths.includes(prefix + '/start/story/#story-media'));
    }
  }
});

test('manga, fan playlist and individual films are linked from the matching stories in every language', async () => {
  const chapter = stories.find(s => s.id === 'new-chapter');
  const filmIds = chapter.episodes.filter(e => e.videoId).map(e => e.videoId);
  assert.equal(filmIds.length, 8);
  unique(filmIds);
  for (const id of filmIds) assert.match(id, /^[\w-]{11}$/);
  assert.match(chapter.playlist, /^https:\/\/www\.youtube\.com\/playlist\?list=[\w-]+$/);
  for (const {prefix} of locales) {
    const nodes = await guideDom(prefix + '/start/story/');
    const links = nodes.filter(n => n.tagName === 'a');
    assert.ok(links.some(n => href(n) === '#story-media'));
    const media = links.filter(n => n.closest('section')?.getAttribute('id') === 'story-media');
    for (const item of ['B0H241NDKN','B0FTFGBXP3','B0FTFJPZTS?binding=kindle_edition']) {
      assert.ok(media.some(n => href(n) === 'https://www.amazon.co.jp/dp/' + item));
    }
    const fan = n => n.closest('[data-analytics-fan-channel]')?.dataset.analyticsFanChannel === 'カオス屋みや';
    assert.ok(media.some(n => href(n) === '#new-chapter'));
    assert.ok(media.some(n => fan(n) && href(n) === chapter.playlist));
    assert.ok(media.some(n => fan(n) && href(n) === watch(chapter.episodes[0].videoId)));
    for (const episode of chapter.episodes) {
      const row = links.find(n => href(n) === episode.url)?.closest('li');
      assert.ok(row, episode.title);
      const films = links.filter(n => n.closest('li') === row && fan(n));
      assert.deepEqual(films.map(href), episode.videoId ? [watch(episode.videoId)] : [], episode.title);
    }
  }
});
