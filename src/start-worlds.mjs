// A short first encounter for each card. The full glossary stays one link away.
const worlds = [
  {
    id: 'ishtar',
    tagline: '宇宙を旅する、音楽と物語の世界。',
    intro: '宇宙船「イシュタール号」に乗って、仲間と旅をする音楽プロジェクトです。ライブに参加するあなたも、船を動かす「クルー」の一員です。',
    video: ['Wn4g3jd9D8c', '大阪公演のダイジェストを見る'],
    links: [['/start/story/', 'イシュタールの物語を読む'], ['/start/story/#story-media', '漫画と映像でも楽しむ'], ['/start/music/#kyoushin', '『響新共命』の収録曲を見る']]
  },
  {
    id: 'kamimusuhi',
    tagline: '日本の風景と、いにしえの響き。',
    intro: '總水とおまさんと油川さゆりさんのユニットです。日本各地で生まれたメロディーに、昔ながらの情景を描いた言葉を重ねて歌います。',
    source: 'kamimusuhi',
    links: [['/start/music/#ame', '『あめむすび』の収録曲を見る']]
  },
  {
    id: 'emerald',
    tagline: '声と語りと、クリスタルボウル。',
    intro: 'とおまさんの朗読に、大井映理子さんのクリスタルボウルの音が重なります。ゆっくりと響く音の中で、物語に耳を傾けてみてください。',
    video: ['t42PiymVfQY', '『創造の探求』の特別映像を見る'],
    links: [['/start/music/#creation', '『創造の探求』の収録曲を見る'], ['/start/music/#life', '『生命の花』の収録曲を見る']]
  },
  {
    id: 'kamigoto',
    tagline: '歌と舞と言葉が重なる、神話の世界。',
    intro: '「神言」と書いて「かみごと」。とおまさんの歌、Yukakoさんの舞、大井映理子さんのクリスタルボウルで、古事記などの言葉をひもときます。',
    video: ['2LBPT_Nu4rU', '「神言」の楽しみ方を聞く'],
    source: 'kamigoto',
    links: []
  },
  {
    id: 'keu',
    tagline: '声と楽器の響きを、もっと身近に。',
    intro: 'とおまさんの歌声と楽器の細やかな響きを楽しめる、TOMA ACOUSTIC LIVE。2027〜2028年の公演予定では「KEU」という名前が目印です。',
    video: ['bDSRfhUJFoM', '2026年のアコースティックライブを観る'],
    links: [['/schedule/#live-events', 'これからの予定を見る']]
  },
  {
    id: 'tenmarche-talk',
    tagline: 'お店をめぐって、とおまさんのお話も。',
    intro: '手づくりの作品やセッションなど、出店者それぞれの得意なことに出会えるテンマルシェ。2027年には、とおまさんのトークショーも一緒に楽しめます。',
    source: 'tenmarche',
    video: ['Gl8oLyr4tLY', 'これまでの出店者紹介を見る'],
    links: [['/schedule/#live-events', 'これからの予定を見る']]
  }
];

export function startWorlds({termIndex, seasons, esc, ext, link}) {
  const icon = id => `<img alt="" src="/assets/world-${id}.svg" width="80" height="80">`;
  const title = id => esc(termIndex.get(id).name) + (id==='keu' ? '<small>TOMA ACOUSTIC LIVE</small>' : '');
  function card({id, tagline}) {
    return `<a class="world-card world-${id}" href="/words/#${id}" aria-haspopup="dialog" aria-controls="world-${id}">
      ${icon(id)}<h3>${title(id)}</h3><p>${tagline}</p>
      ${id==='ishtar'?'<small class="world-tour">TOMA LIVE · WHITEBURN</small>':''}
      <span class="world-more">もう少し知る <span aria-hidden="true">＋</span></span>
    </a>`;
  }
  const tours = `<div class="world-tours">
    <p>ライブで見かける「TOMA LIVE」には、年ごとにテーマがあります。</p>
    ${seasons.slice(-3).map(([year, theme])=>link(`/start/history/#year-${year}`,`<time>${year}</time><span translate="no">${esc(theme)}</span>`)).join('')}
  </div>`;
  function dialog({id, intro, video, links, source}) {
    const term = termIndex.get(source);
    return `<dialog class="live-note world-dialog world-${id}" id="world-${id}" aria-labelledby="world-${id}-title">
      <div class="live-note-body">
        <form method="dialog" class="live-note-top">
          <span>音楽とイベント</span><button type="submit" autofocus>閉じる <span aria-hidden="true">×</span></button>
        </form>
        <div class="live-note-copy">
          <div class="live-note-heading">${icon(id)}<h2 id="world-${id}-title">${title(id)}</h2></div>
          <p>${intro}</p>${id==='ishtar'?tours:''}
          <div class="world-paths">
            ${video?ext('https://www.youtube.com/watch?v='+video[0],video[1],'text-link','official_youtube'):''}
            ${term?ext(term.source,esc(term.sourceLabel),'text-link',id==='kamimusuhi'?'official_youtube':''):''}
            ${links.map(([url,label])=>link(url,label)).join('')}
            ${link('/words/#'+id,'ことばの案内帳で詳しく知る')}
          </div>
        </div>
      </div>
    </dialog>`;
  }
  return `<section class="section soft-section" id="music-world" aria-labelledby="world-title"><div class="container">
    <p class="eyebrow">MANY SOUNDS, ONE TOMA</p>
    <h2 id="world-title">ひとりの、とおまさん。<br>いくつもの、音の世界。</h2>
    <p class="world-lead">ロックも、祈りも、物語も。<br>同じ人が歌っているの？と驚くほど、さまざまな音楽の世界が広がっています。<br>あなたは、どの世界が気になりますか？</p>
    <div class="world-grid">${worlds.map(card).join('')}</div>
    ${worlds.map(dialog).join('')}
  </div></section>`;
}
