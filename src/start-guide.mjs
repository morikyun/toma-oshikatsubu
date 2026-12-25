
import {readFileSync} from 'node:fs';
import {startWorlds} from './start-worlds.mjs';

const read = name => JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), 'utf8'));
const stories = read('ishtar-story');
const concerts = read('live-history');
const works = read('music-works');

const seriesNotes = {
  mission: 'イシュタール号の隊長の目を通して、プロジェクトの始まりから2023年の暮れまでをたどる全8章。',
  'new-chapter': '新世界樹の種は、どう芽吹くのでしょう。大阪公演の新曲につながる、本編7話と外伝2話です。',
  'new-life': 'アルバム『響新共命』の9曲が生まれるまでを、曲と同じ題名の物語でたどります。'
};
const seasons = [
  ['2022', 'Connect a New World Tour', '大阪から、全国をめぐるツアーがスタート。'],
  ['2023', '松明巡り', '名古屋の第二幕に合わせ、全国14か所で初めての燈詠祭り。'],
  ['2024', '世界にあなたというスパイスを', '新横浜の「1粒目」から大阪の「7粒目」へ。'],
  ['2025', '響新共命', '大阪で、物語「新章が始まる」から生まれた新曲9曲を披露。'],
  ['2026', 'WHITEBURN', '冬至の12月22日、神田明神ホールで「WHITEBURN 5」を開催。']
];
const kinds = {
  toma: 'TOMA LIVE', acoustic: 'TOMA ACOUSTIC LIVE', kamimusuhi: 'カミムスヒ',
  kamigoto: '神言 -kamigoto-', emerald: 'エメラルドタブレット', eureka: 'Eureka'
};
const sections = {
  story: ['STORIES', 'イシュタールの物語', '總水とおまさんのブログで読める「超次元トリッパー☆イシュタール」の3つの連載。全26話を公開順に並べました。'],
  history: ['LIVE HISTORY', '過去のライブ年表', '總水とおまさんが2022年から2026年にかけて、ライブハウスやホールで行った主な公演を開催日順にまとめました。'],
  music: ['DISCOGRAPHY', '音楽作品一覧', '總水とおまさんの音楽を、配信作品と収録曲から探せます。気になる作品を開いて、配信先を選んでみてください。']
};
const storyIntro = '超次元トリッパー☆イシュタールには、とおまさん自身が綴った物語があります。初めてなら、イシュタール号の隊長が登場する「Mission of Ishtar」からどうぞ。';
const number = n => String(n).padStart(2, '0');
const date = value => `<time datetime="${value}">${value.replaceAll('-', '.')}</time>`;
const plus = '<span class="guide-toggle" aria-hidden="true"></span>';
const link = (url, text) => `<a class="text-link" href="${url}">${text} <span aria-hidden="true">→</span></a>`;

export function startGuide({site, termIndex, esc, ext, layout, heading}) {
  const worlds = startWorlds({termIndex, seasons, esc, ext, link});
  const name = title => `<span translate="no" lang="ja">${esc(title)}</span>`;
  const icon = key => `<img class="guide-art" alt="" width="168" height="140" src="/assets/guide-${key}.svg">`;
  const jumps = (links, extraClass='') => `<nav class="guide-jumps${extraClass}" aria-label="このページの目次">${links.map(([hash, text]) =>
    `<a href="#${hash}">${text}<span aria-hidden="true">↓</span></a>`).join('')}</nav>`;

  const contents = jumps([
    ['tomoko-hour','斎名智子アワー'], ['first-videos','ライブ映像'], ['music-world','音楽とイベント'], ['stories','イシュタールの物語'],
    ['history','ライブ年表'], ['music','音楽作品一覧'], ['oto-mikuji','音みくじ'], ['moon-streams','新月・満月配信']
  ], ' container');
  const fortune = `<div id="oto-mikuji" class="guide-invite fortune">
    ${icon('fortune')}<div><p class="eyebrow">SOUND FORTUNE</p><h2>とおまの音みくじ</h2>
    <p>何を聴こうか迷ったら、5つの質問に答えてみてください。今の気分に合う一曲に出会える、ファンが作ったお楽しみサイトです。</p>
    ${ext(site.links.otoMikuji, '音みくじをひいてみる', 'button button-outline')}</div></div>`;

  const overview = `
    <section class="container section" id="stories">
      ${heading('STORIES OF ISHTAR','音楽と、物語の世界へ。','/start/story/','イシュタールの物語 全26話')}
      <p class="section-lead">${storyIntro}</p>
      <div class="guide-series">${stories.map(({id, title, episodes}, i) => `
        <article><p class="eyebrow">SERIES &nbsp; ${number(i+1)}</p><h3>${name(title)}</h3>
          <p>${seriesNotes[id]}</p>
          <div>${ext(episodes[0].url,'第1話を読む')}${link(`/start/story/#${id}`,'全話を見る')}</div>
        </article>`).join('')}</div>
      <p class="story-media-link">${link('/start/story/#story-media','漫画と映像でも楽しむ')}</p>
    </section>
    <section class="container guide-timeline" id="history">
      <div>${heading('LIVE HISTORY','音楽が歩んできた、軌跡。')}
        <p>年ごとのTOMA LIVEをひとつずつ。年表では、ほかのプロジェクトの公演や会場も探せます。</p>
        ${link('/start/history/', '過去のライブ年表を見る')}</div>
      <ol>${seasons.map(([year, title]) => `<li><a href="/start/history/#year-${year}"><time>${year}</time>${name(title)}<span aria-hidden="true">→</span></a></li>`).join('')}</ol>
    </section>
    <section class="container guide-choices section" id="music" aria-label="音楽の探し方">
      <div class="guide-invite">${icon('music')}<div><p class="eyebrow">DISCOGRAPHY</p><h2>音楽作品一覧</h2>
        <p>『誓い』や『響新共命』、エメラルドタブレットの作品など。ライブで聴いたあの曲を、収録曲から探してみませんか。</p>
        <a class="button" href="/start/music/">作品と収録曲を見る <span aria-hidden="true">→</span></a></div>
      </div>${fortune}
    </section>`;

  function page(key, body) {
    const [label, title, intro] = sections[key];
    return layout(`start/${key}`, title, intro, `
      <div class="container guide">
        <a class="text-link guide-back" href="/start/#${key==='story'?'stories':key}"><span aria-hidden="true">←</span> はじめての方へ</a>
        <header class="guide-head"><div><p class="eyebrow">${label}</p><h1>${title}</h1><p>${intro}</p></div>${icon(key)}</header>
        ${body}
        <nav class="guide-next" aria-label="関連ページ">${Object.entries(sections).filter(([id])=>id!==key).map(([id,[,text]]) => link(`/start/${id}/`,text)).join('')}</nav>
      </div>`);
  }

  const companions = {
    mission: link('/start/music/#chikai','『誓い』の収録曲を見る'),
    'new-chapter': link('/start/history/#osaka-2025','新曲9曲を披露した大阪公演へ'),
    'new-life': link('/start/music/#kyoushin','『響新共命』の収録曲を見る')
  };
  const newChapter = stories.find(s=>s.id==='new-chapter');
  const watch = id => 'https://www.youtube.com/watch?v='+id;
  const media = `<section id="story-media">
    ${heading('MORE WAYS TO ENJOY','漫画と映像でも楽しむ')}
    <div class="story-media-grid">
      <article>
        <p class="eyebrow">AMAZON KINDLE</p>
        <h3>音村紗恵子さんの漫画</h3>
        <p>とおまさんの物語が、音村紗恵子さんの描く漫画になりました。イシュタール号の旅の始まりと、新世界樹の物語。どちらから読みますか？</p>
        <div class="world-paths">
          ${ext('https://www.amazon.co.jp/dp/B0H241NDKN','「Mission of Ishtar」①を読む')}
          ${ext('https://www.amazon.co.jp/dp/B0FTFGBXP3','「芽ぐむ歌」①を読む')}
          ${ext('https://www.amazon.co.jp/dp/B0FTFJPZTS?binding=kindle_edition','Kindleでシリーズを見る')}
        </div>
      </article>
      <article data-analytics-fan-channel="カオス屋みや">
        <p class="eyebrow">YOUTUBE</p>
        <h3>カオス屋みやさんの映像</h3>
        <p>「新章が始まる」の本編7話と外伝「星渡りの歌」を、カオス屋みやさんが映像に。最初から楽しむなら、第1話「芽ぐむ歌」からどうぞ。</p>
        <div class="world-paths">
          ${ext(watch(newChapter.episodes[0].videoId),'第1話「芽ぐむ歌」を観る')}
          ${link('#new-chapter','各話を物語の順に選ぶ')}
          ${ext(newChapter.playlist,'YouTubeで再生リストを見る')}
        </div>
      </article>
    </div>
  </section>`;
  function episodeRow(episode, index, series) {
    const sequence = episode.extra ? '–' : number(series.slice(0,index+1).filter(item=>!item.extra).length);
    const label = `<span class="guide-index">${sequence}</span><span>${episode.extra?'<small>外伝</small> ':''}${name(episode.title)}</span>${date(episode.date)}`;
    const video = episode.videoId ? `<span class="episode-film" data-analytics-fan-channel="カオス屋みや">
      ${ext(watch(episode.videoId),'<span class="sr-only">'+name(episode.title)+'</span>映像','text-link')}
    </span>` : '';
    return `<li>${ext(episode.url,label,'guide-episode')}${video}</li>`;
  }
  const story = page('story', `
    ${jumps([...stories.map(s=>[s.id, name(s.title)]),['story-media','漫画と映像']])}
    <aside class="guide-note-box"><h2>どこから読む？</h2>
      <p>${storyIntro}</p><p>後の2つの連載は、物語の時間をさかのぼって書かれています。作中の時間に沿って読むなら、「新しい命の響きが始まる」から「新章が始まる」へ。</p></aside>
    ${stories.map(({id, title, episodes}, i) => `<section id="${id}" class="guide-chapter">
      <div><p class="eyebrow">SERIES &nbsp; ${number(i+1)}</p><h2>${name(title)}</h2>
        <p>${seriesNotes[id]}</p>${companions[id]}
        ${id==='new-chapter'?`<div>${link('#story-media','漫画と映像でも楽しむ')}</div>`:''}</div>
      <ol class="guide-episodes">${episodes.map(episodeRow).join('')}</ol>
    </section>`).join('')}
    ${media}`);

  function filters(label, categories, placeholder, total) {
    return `<div class="guide-controls" hidden>
      <label>${label}<select>${Object.entries({all:'すべて',...categories}).map(([value, text])=>
        `<option value="${value}">${esc(text)}</option>`).join('')}</select></label>
      <label>キーワード<input type="search" placeholder="${placeholder}"></label>
      <button type="button">条件をクリア</button>
      <output aria-live="polite"><span class="sr-only">検索結果</span><b>${total}</b> / ${total}</output>
    </div><p class="guide-none" hidden>該当するものがありません。条件を変えてみてください。</p>`;
  }
  function concertRow(item) {
    const osaka = item.date==='2025-10-11';
    const more = [
      osaka ? link('/start/story/#new-chapter','「新章が始まる」を読む') : '',
      item.date==='2026-12-22' ? link('/schedule/toma-relay/', 'TOMA楽しかったリレーへ') : '',
      item.videoId ? ext('https://www.youtube.com/watch?v='+item.videoId,'ダイジェストを見る','text-link','official_youtube') : ''
    ].join('');
    return `<li data-entry="${item.kind}" data-keywords="${esc(kinds[item.kind])} ${esc(item.place)}"${osaka?' id="osaka-2025"':''}>
      ${date(item.date)}
      <div>${item.kind==='toma'?'<small>TOMA LIVE</small> ':''}<strong>${name(item.title)}</strong>
        <div class="guide-venue">${esc(item.place)} · ${name(item.venue)}</div>
        ${more?`<div class="guide-related">${more}</div>`:''}
      </div>${ext(item.url,'関連ブログ')}</li>`;
  }
  const history = page('history', `
    <div data-guide-filter>
      ${filters('公演の種類', kinds, '公演名・開催地・会場名', concerts.length)}
      <div class="guide-years">${seasons.map(([year, title, note])=>{
        const rows = concerts.filter(c=>c.date.startsWith(year));
        return `<details class="guide-year" id="year-${year}">
          <summary><time>${year}</time><span><strong>${name(title)}</strong><span class="guide-highlight">${note}</span></span>
            <span class="guide-count"><b>${rows.length}</b> <span>公演</span></span>
            <span class="guide-single" hidden>1公演</span>${plus}</summary>
          <ol>${rows.map(concertRow).join('')}</ol>
        </details>`;
      }).join('')}</div>
    </div>
    <p class="fine">年ごとに、その年のTOMA LIVEの見どころを添えました。公演には、とおまさんやスタッフのブログにある告知・レポートを添えています。</p>
    ${link('/schedule/', 'これからの予定を見る')}`);

  const projects = {ishtar:'超次元トリッパー☆イシュタール', emerald:'エメラルドタブレット', shinshoku:'Shinshoku', kamimusuhi:'カミムスヒ'};
  const songs = new Map(stories.find(s=>s.id==='new-life').episodes.map(e=>[e.title,e.url]));
  function trackRow(track, id) {
    const url = id==='kyoushin' && songs.get(track);
    return `<li>${name(track)}${url ? ext(url, '<span class="sr-only">'+name(track)+'</span>物語を読む', 'guide-track-story') : ''}</li>`;
  }
  const music = page('music', `
    <div data-guide-filter>
      ${filters('プロジェクト', projects, '曲名・作品名・アーティスト名', works.length)}
      ${works.map(({id, date: release, title, artist, tracks, project, url}, i)=>`
        <details class="guide-album" id="${id}" data-entry="${project}" data-keywords="${esc(projects[project])}"${i===0?' open':''}>
          <summary>${date(release)}
            <span><strong>${name(title).replace(/「[^」]*」/g, match=>`<span class="guide-work-name">${match}</span>`)}</strong><span class="guide-credit">${name(artist)}</span></span>
            <span class="guide-count">${tracks.length} <span>曲</span></span>${plus}</summary>
          <div class="guide-tracks">
            <ol>${tracks.map(track=>trackRow(track, id)).join('')}</ol>
            <div class="guide-related">${ext(url, '配信先を選ぶ','button button-outline')}
              ${id==='kyoushin'?link('/start/story/#new-life','9曲が生まれた物語を読む'):''}</div>
          </div>
        </details>`).join('')}
    </div>
    <p class="fine">日付はTuneCoreに掲載のリリース日です。同じ曲が複数の作品に収録されている場合があります。</p>
    ${ext(site.links.music, '總水とおまのTuneCoreページへ')}
    ${fortune}`);
  return {contents, overview, worlds, pages: {
    'start/story/index.html': story, 'start/history/index.html': history, 'start/music/index.html': music
  }};
}
