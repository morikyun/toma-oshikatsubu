import {eventIsCurrent} from '../public/assets/event-dates.js';

export const RELAY_START = '2027-01-12';
export const RELAY_DAY = '2027-02-02';
export const RELAY_PATH = '/schedule/toma-relay/';
export const RELAY_GROUP = 'https://www.facebook.com/groups/535284548917832';
const photoSource = 'https://ameblo.jp/tomastaff/entry-12988297800.html';
const official = 'https://source-toma.earth/event/';
const tags = ['#TOMA楽しみリレー','#WHITEBURN6','#總水とおま'].map(tag=>`<span>${tag}</span>`).join(' ');
const relayUrl = `https://toma-oshikatsubu.pages.dev${RELAY_PATH}`;
const postFooter = `<p class="relay-tags" translate="no">${tags}</p><p class="relay-post-guide">ライブの楽しみをつなぐ「TOMA楽しみリレー」<br>参加方法はこちら👇<br><span translate="no">${relayUrl}</span></p>`;
const external = (href,label,cls='button',category='') => `<a${category ? ` data-analytics-category="${category}"` : ''} class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only">（外部サイト・新しいタブ）</span></a>`;
const copy = (id,label='この例文をコピー') => `<button type="button" class="relay-copy" data-relay-copy="${id}" hidden>${label}</button>`;
const exampleKind = kind => `<p class="relay-example-kind"><span>コピー用</span>${kind}</p>`;
const post = (id,paragraphs) => `<div class="relay-post-text" id="${id}">${paragraphs.map(p=>`<p>${p}</p>`).join('')}${postFooter}</div>`;
const baton = '次のバトン、どうぞ！ 2/2、あなたは何が楽しみ？';
const photos = {
  backstage: {file:'backstage',width:2000,height:1333,alt:'白い廊下に集まって笑顔を見せる出演者8人',caption:'舞台裏での一枚'},
  stage: {file:'stage',width:2000,height:1333,alt:'青い照明の下で演奏するメンバーと、客席で揺れる色とりどりのペンライト',caption:'客席を彩るペンライト'},
  vocal: {file:'vocal',width:2000,height:1333,alt:'紫の光の中、赤いスカートをまといマイクを手に歌う總水とおまさん',caption:'とおまさんの歌声'},
  group: {file:'group',width:1840,height:1060,alt:'ステージに並んだ出演者と、タオルを掲げる神田明神ホールの観客の集合写真',caption:'神田明神ホールで、みんなと。'}
};

const magnifier = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6"/><path class="relay-plus" d="M10 7v6"/></svg>';

function photoLink(file,alt,width,height,hero=false) {
  const src=`/assets/relay/${file}.jpg`;
  return `<a class="relay-photo-open" href="${src}" title="写真を拡大">
    <img src="${src}" alt="${alt}" width="${width}" height="${height}" ${hero?'fetchpriority="high"':'loading="lazy"'}>
    ${magnifier}<span class="sr-only">写真を拡大</span>
  </a>`;
}

function livePhoto({file,width,height,alt,caption},{hero=false}={}) {
  const label=hero?external(photoSource,'前回のWHITEBURN 5より','relay-photo-source'):caption;
  return `<figure class="relay-live-photo">
    ${photoLink(`whiteburn-5-${file}`,alt,width,height,hero)}
    <figcaption><span>${label}</span><span translate="no" data-photo-credit>撮影：松谷亮志</span></figcaption>
  </figure>`;
}

function relayComposer({afterExamples=false}={}) {
  const suffix=afterExamples?'-after-examples':'';
  const noteId='relay-note'+suffix;
  const draftId='relay-draft'+suffix;
  return `<section class="container relay-template${afterExamples?' relay-template-mobile':''}" id="relay-template${suffix}" aria-labelledby="template-title${suffix}" data-relay-composer>
    <div>
      <p class="relay-kicker">${afterExamples?'見本を参考に、ここからも書けます。':'ひとことから、どうぞ。'}</p>
      <h2 id="template-title${suffix}">楽しみを投稿文にしよう。</h2>
      <p>できた投稿文をコピーして、ご自身のSNSやブログに貼り付けて投稿してください。</p>
      <div data-relay-editor hidden>
        <label for="${noteId}">あなたの「楽しみ！」</label>
        <textarea id="${noteId}" rows="4" placeholder="例）とおまさんの歌を、初めて生で聴けること！" aria-describedby="${noteId}-help"></textarea>
        <p id="${noteId}-help" class="relay-note-help">${afterExamples?'上の入力欄と同じ下書きです。 ':''}このサイトに入力内容は掲載されません。</p>
      </div>
    </div>
    <div class="relay-template-paper">
      ${post(draftId,['バトン受け取った！🙌','2/2 WHITEBURN 6、私はこれが楽しみ！<span data-relay-message></span>',baton])}
      ${copy(draftId,'投稿文をコピー')}
    </div>
  </section>`;
}

const nextPages = `<nav class="container relay-next" aria-labelledby="relay-next-title">
    <h2 id="relay-next-title">とおまさんを、もっと知りたくなったら。</h2>
    <ul>
      <li><a href="/start/"><strong>はじめての方へ</strong><span>おすすめの動画や音楽から、気になる一曲を。</span></a></li>
      <li><a href="/videos/"><strong>ファンのYouTube</strong><span>同じ気持ちで応援する、ファンの声。</span></a></li>
    </ul>
  </nav>`;

export function relayEntrance(now=Date.now()) {
  if(!eventIsCurrent(RELAY_DAY,now))return '';
  return `<section class="container relay-entrance" id="fan-projects" data-event-from="${RELAY_START}" data-event-date="${RELAY_DAY}" hidden aria-labelledby="relay-entrance-title">
    <div><p class="relay-kicker">TOMA推し活部・ファン主催企画</p><p class="relay-entrance-name">TOMA楽しみリレー</p>
      <h2 id="relay-entrance-title">2/2、あなたは<br>何が楽しみ？</h2>
      <p>大阪で開かれるWHITEBURN 6に向けて、1月12日（火）スタート。<br>あなたの「楽しみ！」を、いつものSNSでつなぎませんか。</p>
      <a href="${RELAY_PATH}" class="button relay-button">特設ページ・投稿例を見る</a>
    </div>
    <div class="relay-entrance-note"><span class="relay-note-mark" aria-hidden="true">“</span><p>最初の一音が楽しみ！</p><span class="relay-note-divider" aria-hidden="true">✦</span><p>つないでくれて、<br>ありがとう。</p><small translate="no">#TOMA楽しみリレー</small></div>
  </section>`;
}

export function relayPage(now=Date.now()) {
  return `<div class="relay-page">
  <nav class="container relay-breadcrumb" aria-label="パンくず"><a href="/schedule/">これからの予定</a><span aria-hidden="true">/</span><span>TOMA楽しみリレー</span></nav>
  <section class="container relay-hero" aria-labelledby="relay-title">
    <div class="relay-event-copy">
      <p class="relay-kicker">TOMA推し活部・ファン参加企画</p>
      <h1 id="relay-title">TOMA楽しみリレー</h1>
      <p class="relay-night"><strong translate="no">WHITEBURN 6</strong> <time datetime="${RELAY_DAY}">2027.2.2（火）</time> <span>大阪・Takara Osaka</span></p>
      <p class="relay-project"><span>總水とおまの音楽プロジェクト</span> <span>超次元トリッパー☆イシュタール</span></p>
      <p class="relay-question">このライブ、あなたは何が楽しみ？</p>
      <p>会場で聴く人も、おうちから観る人も。<br>2/2のライブに向けて、あなたの「楽しみ！」をSNSでつなごう。</p>
      <p class="relay-period"><strong>リレー期間</strong> <time datetime="${RELAY_START}">2027年1月12日（火）</time> <span>〜 2月2日（火）の開演前まで</span></p>
      <p class="relay-closed" data-relay-closed data-relay-until="${RELAY_DAY}"${eventIsCurrent(RELAY_DAY,now)?' hidden':''}>このリレーは終了しました。つないでくれたみなさん、ありがとうございました！</p>
      <div class="relay-actions"><a class="button relay-button" href="#relay-template">楽しみを書いてみる</a>${external(official,'公演の公式案内','relay-text-link')}</div>
    </div>
    ${livePhoto(photos.group,{hero:true})}
  </section>
  <nav class="container relay-jumps" aria-label="リレーのページ内メニュー">
    <a href="#how-to">参加方法</a><a href="#relay-template">投稿文を作る</a><a href="#examples">コピー用の見本</a><a href="#gather">Facebookグループ</a><a href="#relay-live">公演について</a><a href="#relay-digest">ライブ写真</a>
  </nav>
  <section class="container relay-section" id="how-to"><div class="relay-heading"><p class="relay-kicker">HOW TO JOIN</p><h2>バトンは、誰でも受け取れます。</h2><p>前回つないでくれた方も、今回が初めての方も大歓迎。誰かに指名されたり、次の人を指名したりする必要はありません。</p></div><ol class="relay-steps">
    <li><span class="relay-step-icon" aria-hidden="true">♡</span><h3>楽しみを、ひとつ。</h3><p>「2/2、私はこれが楽しみ」を考えてみよう。ひとことでも、じっくり書いても。</p></li>
    <li><span class="relay-step-icon" aria-hidden="true">✎</span><h3>いつもの場所に投稿。</h3><p><strong translate="no">#TOMA楽しみリレー</strong> を添えて、いつものSNSやブログへ。下の投稿文も使えます。</p></li>
    <li><span class="relay-step-icon" aria-hidden="true">✦</span><h3>「私も！」で、つなぐ。</h3><p>みんなの楽しみを見かけたら、コメントをひとつ。誰かの投稿に「私も！」と返すだけでも参加できます。</p></li>
  </ol></section>
  ${relayComposer()}
  ${nextPages}
  <section class="container relay-section" id="examples" aria-labelledby="relay-examples-title">
    <div class="relay-heading">
      <h2 id="relay-examples-title">コピーして使える投稿の見本</h2>
      <p>好きな例文をコピーして、<strong>ご自身のSNSやブログに貼り付けてください。</strong><br>自分の言葉に書き換えたら、投稿しましょう！</p>
      <p class="relay-example-note">以下は投稿・返信の見本です。実際の参加者の投稿ではありません。</p>
    </div>
  <div class="relay-example-grid">
    <article class="relay-example">${exampleKind('短文で、気軽に')}<h3>最初の一音が、楽しみ。</h3>${post('relay-short',['バトン受け取った！🙌','2/2、私はこれが楽しみ → 最初の一音で、会場の空気が変わる瞬間！',baton])}${copy('relay-short')}</article>
    <article class="relay-example relay-example-lilac">${exampleKind('初めてのライブ')}<h3>ドキドキも、そのまま。</h3>${post('relay-first',['バトン受け取った！🙌','2/2、私はこれが楽しみ → とおまさんの歌を、初めて生で聴けること。ひとりで参加するので少しドキドキ。でも、会場で同じ「好き」の人に会えたらうれしいな。',baton])}${copy('relay-first')}</article>
    <article class="relay-example relay-example-photo"><figure>${photoLink('home-stream','温かい飲みものとおやつ、パソコンを用意して配信を待つ部屋のイメージ',1200,800)}<figcaption>写真付き投稿のイメージ（AI生成）</figcaption></figure><div class="relay-example-photo-body">${exampleKind('写真＋ひとこと')}<h3>おうち組も、一緒に。</h3>${post('relay-home',['バトン受け取った！🙌','2/2、私はこれが楽しみ → 好きな飲みものとおやつを用意して、配信の最初の音を待つ時間。場所は離れていても、みんなと同じライブを楽しめるのがうれしい！',baton])}${copy('relay-home')}<p class="relay-photo-tip">配信のおともやお出かけの支度など、自分で撮った日常の1枚を添えてみては。</p></div></article>
    <article class="relay-example relay-example-long">${exampleKind('長文で、じっくり')}<h3>「楽しかった！」の、その次。</h3>${post('relay-long',[
      'バトン受け取った！🙌',
      '12月のWHITEBURN 5が終わった帰り道、もう「次はいつだろう」と考えていました。',
      '2/2、私はこれが楽しみ。前回から少し時間がたって、同じ曲がどんなふうに聞こえるのか。大阪の会場で、どんな景色が見られるのか。',
      '予定にライブの日を書き込んだら、いつもの毎日にも楽しみがひとつ増えました。みなさんの「これが楽しみ」も読んでみたいです。',
      baton
    ])}${copy('relay-long')}</article>
    <article class="relay-example relay-example-sage">${exampleKind('気になっている方も')}<h3>「ちょっと気になる」から。</h3>${post('relay-curious',['バトン受け取った！🙌','2/2、私はこれが楽しみ → みんなの投稿から、ライブのわくわくを分けてもらうこと。まだ参加は考え中だけど、とおまさんの音楽をもう少し聴いてみたい！',baton])}${copy('relay-curious')}</article>
    <article class="relay-example">${exampleKind('お出かけも楽しみに')}<h3>大阪へ行く日まで。</h3>${post('relay-scenery',['バトン受け取った！🙌','2/2、私はこれが楽しみ → 大阪へのお出かけ！ 何を着て行こうかな、終わったら何を食べようかな、と考える時間からもう楽しい。',baton])}${copy('relay-scenery')}</article>
  </div><p class="relay-care">写真は、ご自身で撮ったものや掲載してよいものを。チケットのQRコード・住所などが写り込まないよう、投稿前にひと目確認してください。</p></section>
  ${relayComposer({afterExamples:true})}
  <section class="relay-thanks"><div class="container relay-thanks-grid">
    <div><p class="relay-kicker">PASS IT WITH THANKS</p><h2>「つないでくれて、<br>ありがとう。」</h2>
      <p>投稿を見つけたら、ひとこと返してみませんか。<br>お礼も、共感も、次の楽しみにつながります。</p>
      <p class="relay-example-note">返信の見本です。コメントは、それぞれのSNSで。</p>
    </div>
    <div class="relay-conversation">
      <div class="relay-conversation-post"><small>投稿の見本</small><p>ひとりで初参加。歌を生で聴けるのが楽しみ！</p></div>
      <div class="relay-reply"><span aria-hidden="true">♡</span><div><p id="relay-thanks-one">つないでくれてありがとう🙌 そのドキドキも、楽しみも、バトン受け取りました！</p>${copy('relay-thanks-one','返信例をコピー')}</div></div>
      <div class="relay-reply"><span aria-hidden="true">✦</span><div><p id="relay-thanks-two">私も、最初の一音が楽しみ！ 投稿を読んで、ますます待ち遠しくなったよ。</p>${copy('relay-thanks-two','返信例をコピー')}</div></div>
      <div class="relay-reply"><span aria-hidden="true">♫</span><div><p id="relay-thanks-three">おうち組からも、バトン受け取った！ 一緒に楽しもうね。</p>${copy('relay-thanks-three','返信例をコピー')}</div></div>
    </div>
  </div></section>
  <section class="container relay-section relay-gather" id="gather"><div>
    <p class="relay-kicker">「つないだよ！」が集まる場所。</p><h2>Facebookにも、<br>バトンを持ち寄ろう。</h2>
    <p>集合先の「TOMA推し活project」は、推し活部のメンバー向けFacebookグループです。</p>
    <h3 class="relay-member-heading">すでに入部している方</h3>
    <p>グループで楽しみをシェアしたり、仲間の投稿にコメントしたり。ほかのSNSやブログに書いた方は、投稿のリンクを添えても。</p>
    ${external(RELAY_GROUP,'Facebookの集合場所へ','button relay-button')}
    <p class="relay-small">Facebookへのログインが必要です。</p>
    <section class="relay-join" aria-labelledby="relay-join-title"><h3 id="relay-join-title">まだ入部していない方へ</h3>
      <p>一緒に「好き」を話せる仲間に出会いませんか。Facebookグループへの参加には、まず推し活部への入部が必要です。</p>
      <p>入部対象は、とおまさんのライブに参加したことがある方。会場・オンライン配信のどちらも対象です。</p>
      <a class="button button-outline" href="/club/#join">入部のご案内・申し込みへ</a>
      <p class="relay-small">リレーは、入部前でもいつものSNSから参加できます。</p>
    </section>
  </div><aside class="relay-platform-note"><h3>いつもの場所で、大丈夫。</h3><dl><div><dt>Facebook</dt><dd>部員の方はグループでコメント。自分のタイムラインへの投稿でも。</dd></div><div><dt>アメブロ</dt><dd>記事にひとこと。共通タグは投稿画面のハッシュタグ設定へ。</dd></div><div><dt>X</dt><dd>ひとことポスト。見かけた投稿を引用してつないでも。</dd></div><div><dt>Instagram / TikTok</dt><dd>写真や短い動画に、自分の言葉と共通タグを添えて。</dd></div></dl></aside></section>
  <section class="container relay-stream" id="relay-live" aria-labelledby="relay-live-title">
    <div class="relay-stream-copy"><p class="relay-kicker">リレーのゴールは、この日。</p><h2 id="relay-live-title" translate="no">TOMA LIVE 2026「WHITEBURN」6</h2>
      <p class="relay-stream-date"><span>公演日</span><time datetime="${RELAY_DAY}T18:00:00+09:00">2027.2.2（火）18:00開演</time><small>開場 17:00・日本時間</small></p>
      <p>会場は、大阪の「Takara Osaka」。オンライン配信でも参加できます。</p>
      <p>内容や時間は変更になる場合があります。お出かけの前に、公式の案内をご確認ください。</p>
      ${external(official,'公式イベント一覧を見る','button relay-button')}
    </div>
    <div class="relay-stream-video"><div class="youtube-player"><iframe translate="no" src="https://www.youtube-nocookie.com/embed/tKrLZ7mfVF8?autoplay=0&amp;playsinline=1" title="TOMA LIVE「WHITEBURN」④　Digest" width="560" height="315" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="relay-video-title" translate="no">TOMA LIVE「WHITEBURN」④　Digest</p>${external('https://www.youtube.com/watch?v=tKrLZ7mfVF8','YouTubeでダイジェストを見る','relay-text-link','official_youtube')}</div>
  </section>
  <section class="container relay-section relay-gallery" id="relay-digest" aria-labelledby="relay-digest-title">
    <div class="relay-heading">
      <div><p class="relay-kicker" translate="no">WHITEBURN 5 · 2026.12.22</p><h2 id="relay-digest-title">写真で、ライブの空気をひと足先に。</h2></div>
      ${external(photoSource,'公式スタッフブログで見る','relay-text-link')}
    </div>
    <div class="relay-photo-grid" data-photo-gallery>
      ${livePhoto(photos.backstage)}
      ${livePhoto(photos.stage)}
      ${livePhoto(photos.vocal)}
      ${livePhoto(photos.group)}
    </div>
  </section>
  <section class="container relay-finish"><p>ひとことから、ひとりから。</p><h2>次のバトン、どうぞ！</h2><p>2/2、あなたは何が楽しみ？</p><a class="button relay-button" href="#relay-template">楽しみを書いてみる</a><p class="relay-small">主催：TOMA推し活部<br>ファンによる自主企画です。公演・アーティスト公式の企画とは運営が異なります。</p><a class="relay-text-link" href="/schedule/">これからの予定に戻る</a></section>
  <dialog class="relay-viewer" aria-label="写真の拡大表示">
    <div class="relay-viewer-tools">
      <span data-photo-label></span>
      <button type="button" data-photo-zoom>${magnifier}<span>拡大</span><span>全体表示</span></button>
      <button type="button" data-photo-close autofocus><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 5 14 14M19 5 5 19"/></svg>閉じる</button>
    </div>
    <div class="relay-viewer-frame" tabindex="0"></div>
    <div class="relay-viewer-nav" hidden>
      <button type="button" data-photo-prev aria-label="前の写真"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg></button>
      <span class="relay-viewer-count" role="status" aria-atomic="true"><span data-photo-position></span><span class="sr-only" data-photo-description></span></span>
      <button type="button" data-photo-next aria-label="次の写真"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button>
    </div>
  </dialog>
  <p class="sr-only" role="status" aria-live="polite" data-relay-copy-status></p>
  </div>`;
}
