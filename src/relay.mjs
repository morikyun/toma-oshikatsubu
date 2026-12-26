import {relayTalks} from './relay-talks.mjs';

export const RELAY_START = '2026-12-04';
export const RELAY_DAY = '2026-12-22';
export const RELAY_PATH = '/schedule/toma-relay/';
export const RELAY_GROUP = 'https://www.facebook.com/groups/535284548917832';
const photoSource = 'https://ameblo.jp/tomastaff/entry-12988297800.html';
const setlist = 'https://www.youtube.com/playlist?list=PLevU-_lUN2oY';
const setlistCreator = 'https://www.youtube.com/@hitakami2222';
const tags = ['#TOMA楽しかったリレー','#WHITEBURN5','#總水とおま','#神田明神'].map(tag=>`<span>${tag}</span>`).join(' ');
const relayUrl = `https://toma-oshikatsubu.pages.dev${RELAY_PATH}`;
const postFooter = `<p class="relay-tags" translate="no">${tags}</p><p class="relay-post-guide">みんなの感想をつなぐ「TOMA楽しかったリレー」<br>参加方法はこちら👇<br><span translate="no">${relayUrl}</span></p>`;
const external = (href,label,cls='button',category='') => `<a${category ? ` data-analytics-category="${category}"` : ''} class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only">（外部サイト・新しいタブ）</span></a>`;
const copy = (id,label='この例文をコピー') => `<button type="button" class="relay-copy" data-relay-copy="${id}" hidden>${label}</button>`;
const exampleKind = kind => `<p class="relay-example-kind"><span>コピー用</span>${kind}</p>`;
const post = (id,paragraphs) => `<div class="relay-post-text" id="${id}">${paragraphs.map(p=>`<p>${p}</p>`).join('')}${postFooter}</div>`;
const baton = '次のバトン、どうぞ！ どの瞬間が忘れられない？';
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
  const label=hero?external(photoSource,'12月22日 WHITEBURN 5より','relay-photo-source'):caption;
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
      <h2 id="template-title${suffix}">感想を投稿文にしよう。</h2>
      <p>できた投稿文をコピーして、ご自身のSNSやブログに貼り付けて投稿してください。</p>
      <div data-relay-editor hidden>
        <label for="${noteId}">あなたの「楽しかった！」</label>
        <textarea id="${noteId}" rows="4" placeholder="例）あの曲が始まった瞬間、涙が出た！" aria-describedby="${noteId}-help"></textarea>
        <p id="${noteId}-help" class="relay-note-help">${afterExamples?'上の入力欄と同じ下書きです。 ':''}このサイトに感想は掲載されません。</p>
      </div>
    </div>
    <div class="relay-template-paper">
      ${post(draftId,['12/22 WHITEBURN 5、楽しかった！🙌<span data-relay-message></span>',baton])}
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

export function relayEntrance() {
  return `<section class="container relay-entrance" id="fan-projects" aria-labelledby="relay-entrance-title">
    <div><p class="relay-kicker">TOMA推し活部・ファン主催企画</p><p class="relay-entrance-name">TOMA楽しかったリレー</p>
      <h2 id="relay-entrance-title">12/22、どの瞬間が<br>忘れられない？</h2>
      <p>WHITEBURN 5の余韻を、いつものSNSで。<br>会場でも、おうちでも、あなたの「楽しかった！」を聞かせてください。</p>
      <a href="${RELAY_PATH}" class="button relay-button">特設ページ・投稿例を見る</a>
    </div>
    <div class="relay-entrance-note"><span class="relay-note-mark" aria-hidden="true">“</span><p>最初の一音で、鳥肌！</p><span class="relay-note-divider" aria-hidden="true">✦</span><p>私も！ あの瞬間に<br>もう一度戻りたい。</p><small translate="no">#TOMA楽しかったリレー</small></div>
  </section>`;
}

export function relayPage() {
  return `<div class="relay-page">
  <nav class="container relay-breadcrumb" aria-label="パンくず"><a href="/schedule/">これからの予定</a><span aria-hidden="true">/</span><span>TOMA楽しかったリレー</span></nav>
  <section class="container relay-hero" aria-labelledby="relay-title">
    <div class="relay-event-copy">
      <p class="relay-kicker">TOMA推し活部・ファン参加企画</p>
      <h1 id="relay-title">TOMA楽しかったリレー</h1>
      <p class="relay-night"><strong translate="no">WHITEBURN 5</strong> <time datetime="${RELAY_DAY}">2026.12.22</time> <span>東京・神田明神ホール</span></p>
      <p class="relay-project"><span>總水とおまの音楽プロジェクト</span> <span>超次元トリッパー☆イシュタール</span></p>
      <p class="relay-question">あの夜、どの瞬間が忘れられない？</p>
      <p>あの歌声。鳴りやまない拍手。<br>会場でも、配信でも、アーカイブでも。<br>「楽しかった！」をSNSでつなごう。</p>
      <div class="relay-actions"><a class="button relay-button" href="#relay-template">感想を書いてみる</a><a class="relay-text-link" href="#examples">コピー用の見本</a></div>
    </div>
    ${livePhoto(photos.group,{hero:true})}
  </section>
  <section class="relay-letter" id="relay-thanks" aria-labelledby="relay-letter-title">
    <div class="container relay-letter-body">
      <div>
        <p class="relay-kicker">「TOMA楽しみリレー」に参加してくれたみなさんへ</p>
        <h2 id="relay-letter-title">ライブを待つ時間まで、<br>楽しかった。ありがとう！</h2>
      </div>
      <div>
        <p><time datetime="${RELAY_START}">2026年12月4日</time>に始まった「TOMA楽しみリレー」。たくさんの方がバトンをつないでくださって、本当にありがとうございました！</p>
        <p>みなさんの「これが楽しみ！」を読むたびに、私たちもわくわくして、当日がますます待ち遠しくなりました。</p>
        <p>そして迎えた12月22日。神田明神ホールは大盛り上がり！ 今度はあの熱気を、みんなの「楽しかった！」でつないでいきましょう。</p>
        <p class="relay-signature">TOMA推し活部より</p>
      </div>
    </div>
  </section>
  <nav class="container relay-jumps" aria-label="リレーのページ内メニュー">
    <a href="#how-to">参加方法</a><a href="#relay-template">投稿文を作る</a><a href="#examples">コピー用の見本</a><a href="#gather">Facebookグループ</a>
    <a href="#divine-link-project">12/29の特別配信</a><a href="#relay-setlist">セットリスト</a><a href="#relay-talks">対談動画</a><a href="#relay-stream">12/16の公式配信</a><a href="#relay-digest">ライブ写真</a>
  </nav>
  <section class="container relay-section" id="how-to"><div class="relay-heading"><p class="relay-kicker">HOW TO JOIN</p><h2>バトンは、誰でも受け取れます。</h2><p>今回からの参加も大歓迎。誰かに指名されたり、次の人を指名したりする必要はありません。</p></div><ol class="relay-steps">
    <li><span class="relay-step-icon" aria-hidden="true">♡</span><h3>ひとつ、思い出してみる。</h3><p>帰り道に口ずさんだ曲は？ もう一度見たい場面は？ 「最高だった！」のひとことでも大丈夫。</p></li>
    <li><span class="relay-step-icon" aria-hidden="true">✎</span><h3>いつもの場所に投稿。</h3><p><strong translate="no">#TOMA楽しかったリレー</strong> を添えて、いつものSNSやブログへ。下の投稿文も使えます。</p></li>
    <li><span class="relay-step-icon" aria-hidden="true">✦</span><h3>「私も！」で、つなぐ。</h3><p>みんなの感想を見かけたら、コメントをひとつ。誰かの投稿に「私も！」と返すだけでも参加できます。</p></li>
  </ol></section>
  ${relayComposer()}
  ${nextPages}
  <section class="container relay-section" id="examples" aria-labelledby="relay-examples-title">
    <div class="relay-heading">
      <h2 id="relay-examples-title">コピーして使える感想の見本</h2>
      <p>好きな例文をコピーして、<strong>ご自身のSNSやブログに貼り付けてください。</strong><br>自分の言葉に書き換えたら、投稿しましょう！</p>
      <p class="relay-example-note">以下は投稿・返信の見本です。実際の参加者の投稿ではありません。</p>
    </div>
  <div class="relay-example-grid">
    <article class="relay-example">${exampleKind('短文で、気軽に')}<h3>最初の一音で、鳥肌！</h3>${post('relay-short',['最初の一音で鳥肌。最後は手が痛くなるくらい拍手した！🙌',baton])}${copy('relay-short')}</article>
    <article class="relay-example relay-example-lilac">${exampleKind('初めてのライブ')}<h3>ひとりで来たはずが。</h3>${post('relay-first',['初めてのWHITEBURN。ひとりでドキドキしてたのに、気づけば隣の人と顔を見合わせて笑ってた。あの瞬間、来てよかったなあって思ったよ。',baton])}${copy('relay-first')}</article>
    <article class="relay-example relay-example-photo"><figure>${photoLink('home-stream','温かい飲みものとおやつ、パソコンを用意して配信を待つ部屋のイメージ',1200,800)}<figcaption>写真付き投稿のイメージ（AI生成）</figcaption></figure><div class="relay-example-photo-body">${exampleKind('写真＋ひとこと')}<h3>おうち組も、一緒に。</h3>${post('relay-home',['配信のおともに、熱々のココアを用意。とおまさんの歌に夢中で、気づいたらすっかり冷めてました😂 おうちでもこんなに踊れるんだ！',baton])}${copy('relay-home')}<p class="relay-photo-tip">配信のおともや帰り道の景色など、自分で撮った日常の1枚を添えてみては。</p></div></article>
    <article class="relay-example relay-example-long">${exampleKind('長文で、じっくり')}<h3>「楽しみ！」の、そのあと。</h3>${post('relay-long',[
      '「あの曲を生で聴くのが楽しみ！」って、リレーに書いた私。いざイントロが流れたら、うれしすぎて声が出なかった。',
      'でも、歌が始まったら、周りからも口ずさむ声が聞こえてきて。気づいたら私も一緒に歌ってた。',
      '帰りの電車で、開演前に書いた自分の投稿を読み返しました。あの日の私に教えてあげたい。想像してたより、ずっとずっと楽しかったよ！',
      baton
    ])}${copy('relay-long')}</article>
    <article class="relay-example relay-example-sage">${exampleKind('アーカイブで発見')}<h3>もう一回、ここだけ！</h3>${post('relay-curious',['アーカイブで見返したら、あの曲の途中でメンバーが目を合わせて笑ってた！ そこだけ何度も巻き戻して、私までにやにや。',baton])}${copy('relay-curious')}</article>
    <article class="relay-example">${exampleKind('ありがとうを伝える')}<h3>帰り道までが、ライブ。</h3>${post('relay-scenery',['「どの曲がよかった？」って話しながら歩いたら、駅まであっという間。誘ってくれてありがとう。次も一緒に行こうね！',baton])}${copy('relay-scenery')}</article>
  </div><p class="relay-care">写真は、ご自身で撮ったものや掲載してよいものを。チケットのQRコード・住所などが写り込まないよう、投稿前にひと目確認してください。</p></section>
  ${relayComposer({afterExamples:true})}
  <section class="relay-thanks"><div class="container relay-thanks-grid">
    <div><p class="relay-kicker">PASS IT WITH THANKS</p><h2>「つないでくれて、<br>ありがとう。」</h2>
      <p>同じ曲で心が動いた人に、あの瞬間の気持ちを返してみませんか。</p>
      <p class="relay-example-note">返信の見本です。コメントは、それぞれのSNSで。</p>
    </div>
    <div class="relay-conversation">
      <div class="relay-conversation-post"><small>投稿の見本</small><p>最初の一音で鳥肌。最後は手が痛くなるくらい拍手した！🙌</p></div>
      <div class="relay-reply"><span aria-hidden="true">♡</span><div><p id="relay-thanks-one">つないでくれてありがとう🙌 私もあの一音で鳥肌が立ったよ！</p>${copy('relay-thanks-one','返信例をコピー')}</div></div>
      <div class="relay-reply"><span aria-hidden="true">✦</span><div><p id="relay-thanks-two">読んでたら、あの拍手がまた聞こえてきた気がする。ありがとう！</p>${copy('relay-thanks-two','返信例をコピー')}</div></div>
      <div class="relay-reply"><span aria-hidden="true">♫</span><div><p id="relay-thanks-three">おうち組も拍手してたよ！ バトン受け取った。私も書いてみるね。</p>${copy('relay-thanks-three','返信例をコピー')}</div></div>
    </div>
  </div></section>
  <section class="container relay-section relay-gather" id="gather"><div>
    <p class="relay-kicker">「つないだよ！」が集まる場所。</p><h2>Facebookにも、<br>バトンを持ち寄ろう。</h2>
    <p>集合先の「TOMA推し活project」は、推し活部のメンバー向けFacebookグループです。</p>
    <h3 class="relay-member-heading">すでに入部している方</h3>
    <p>グループで感想をシェアしたり、仲間の投稿にコメントしたり。ほかのSNSやブログに書いた方は、投稿のリンクを添えても。</p>
    ${external(RELAY_GROUP,'Facebookの集合場所へ','button relay-button')}
    <p class="relay-small">Facebookへのログインが必要です。</p>
    <section class="relay-join" aria-labelledby="relay-join-title"><h3 id="relay-join-title">まだ入部していない方へ</h3>
      <p>一緒に「好き」を話せる仲間に出会いませんか。Facebookグループへの参加には、まず推し活部への入部が必要です。</p>
      <p>入部対象は、とおまさんのライブに参加したことがある方。会場・オンライン配信のどちらも対象です。</p>
      <a class="button button-outline" href="/club/#join">入部のご案内・申し込みへ</a>
      <p class="relay-small">リレーは、入部前でもいつものSNSから参加できます。</p>
    </section>
  </div><aside class="relay-platform-note"><h3>いつもの場所で、大丈夫。</h3><dl><div><dt>Facebook</dt><dd>部員の方はグループでコメント。自分のタイムラインへの投稿でも。</dd></div><div><dt>アメブロ</dt><dd>記事にひとこと。共通タグは投稿画面のハッシュタグ設定へ。</dd></div><div><dt>X</dt><dd>ひとことポスト。見かけた投稿を引用してつないでも。</dd></div><div><dt>Instagram / TikTok</dt><dd>写真や短い動画に、自分の言葉と共通タグを添えて。</dd></div></dl></aside></section>
  <section class="container relay-stream relay-divine" id="divine-link-project" aria-labelledby="divine-link-title">
    <div class="relay-stream-copy">
      <p class="relay-kicker">ライブ後の特別配信</p>
      <h2 id="divine-link-title">4時間半の読み解き、その続き。</h2>
      <p class="relay-stream-date"><span>配信日時</span><time datetime="2026-12-29T21:00:00+09:00">2026.12.29（火）21:00〜</time><small>日本時間</small></p>
      <p>「私とご縁のある神様って、どんな神様？」</p>
      <p>WHITEBURN 5を前に、とおまさんと「IQM三ツ星レストラン」のみなさんが、参加者一人ひとりと神様とのご縁を読み解いた「DIVINE LINK PROJECT」。</p>
      <p>生配信は、なんと4時間半！ それでも順番が回ってこなかった方のために、ライブを終えたあと、特別に続きを届けてくれることになりました。</p>
      <div class="relay-actions">
        ${external('https://www.youtube.com/watch?v=rG4ga2traOE','YouTubeで配信ページを開く','button relay-button')}
        ${external('https://ameblo.jp/zhenxizhenhua/entry-12988316072.html','神山真希さんの予告を読む','relay-text-link')}
      </div>
    </div>
    <div class="relay-stream-video">
      <div class="youtube-player"><iframe translate="no" src="https://www.youtube-nocookie.com/embed/rG4ga2traOE?autoplay=0&amp;playsinline=1" title="DIVINE LINK PROJECT　coming soon！" width="560" height="315" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
      <p class="relay-video-title" translate="no">DIVINE LINK PROJECT</p>
      <p class="relay-stream-channel"><span>配信チャンネル：</span><span translate="no">神山真希</span></p>
      <details>
        <summary>「DIVINE LINK PROJECT」って？</summary>
        <p>ご縁のある神様の名前や物語を知って、そこからどんな関係を育てていくかを楽しむ企画です。</p>
        ${external('https://ameblo.jp/tomasource/entry-12987911038.html','とおまさんが語る企画のはじまり','relay-text-link')}
        ${external('https://ameblo.jp/zhenxizhenhua/entry-12987877312.html','前回の読み解き企画について読む','relay-text-link')}
      </details>
    </div>
  </section>
  <section class="container relay-stream relay-setlist" id="relay-setlist" aria-labelledby="relay-setlist-title">
    <div class="relay-stream-copy"><p class="relay-kicker">ひたかみさんのプレイリスト</p><h2 id="relay-setlist-title">あの夜の曲を、もう一度。</h2>
      <p>とおまさんの配信で公開された12/22のセットリストを、ひたかみさんがYouTubeのプレイリストにまとめてくださいました。</p>
      <p>もう一度聴きたい一曲を選んで、そのときの気持ちを思い出してみませんか。</p>
      <p class="relay-stream-channel"><span>プレイリスト作成：</span>${external(setlistCreator,'<span translate="no">ひたかみ（@hitakami2222）</span>','relay-text-link')}</p>
      ${external(setlist,'セットリストをYouTubeで聴く','button relay-button')}
    </div>
    <div class="relay-stream-video"><div class="youtube-player"><iframe translate="no" src="https://www.youtube-nocookie.com/embed/videoseries?list=PLevU-_lUN2oY&amp;autoplay=0&amp;playsinline=1" title="WHITEBURN５セットリスト" width="560" height="315" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="relay-video-title" translate="no">WHITEBURN５セットリスト</p><a class="relay-text-link" href="#relay-setlist">このプレイリスト案内へのリンク</a></div>
  </section>
  ${relayTalks()}
  <section class="container relay-stream" id="relay-stream" aria-labelledby="relay-stream-title">
    <div class="relay-stream-copy"><p class="relay-kicker">ライブ前の公式配信</p><h2 id="relay-stream-title">とおまさんが語る、WHITEBURN5。</h2>
      <p class="relay-stream-date"><span>配信日時</span><time datetime="2026-12-16T21:00:00+09:00">2026.12.16（水）21:00</time><small>日本時間</small></p>
      <p>12月22日のライブに向けて、とおまさんが語った想い。ステージを思い浮かべながら、もう一度聞いてみよう。</p>
      <p class="relay-stream-channel"><span>配信チャンネル：</span><span translate="no">總水とおま</span></p>
      ${external('https://www.youtube.com/watch?v=yBVoN2AkfwU','YouTubeで配信ページを開く','button relay-button','official_youtube')}
    </div>
    <div class="relay-stream-video"><div class="youtube-player"><iframe translate="no" src="https://www.youtube-nocookie.com/embed/yBVoN2AkfwU?autoplay=0&amp;playsinline=1" title="12月22日「WHITEBURN5」暁の出航に祝杯を！" width="560" height="315" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="relay-video-title" translate="no">12月22日「WHITEBURN5」暁の出航に祝杯を！</p><a class="relay-text-link" href="#relay-stream">この配信案内へのリンク</a></div>
  </section>
  <section class="container relay-section relay-gallery" id="relay-digest" aria-labelledby="relay-digest-title">
    <div class="relay-heading">
      <div><p class="relay-kicker" translate="no">WHITEBURN 5 · 2026.12.22</p><h2 id="relay-digest-title">写真で振り返る、あの夜。</h2></div>
      ${external(photoSource,'公式スタッフブログで見る','relay-text-link')}
    </div>
    <div class="relay-photo-grid" data-photo-gallery>
      ${livePhoto(photos.backstage)}
      ${livePhoto(photos.stage)}
      ${livePhoto(photos.vocal)}
      ${livePhoto(photos.group)}
    </div>
  </section>
  <section class="relay-place-section" aria-labelledby="relay-place-title"><div class="container relay-place">
    <div class="relay-place-copy"><p class="relay-kicker">この日、この場所で。</p><h2 id="relay-place-title">冬至の日に、<br>神田明神で出会った音。</h2><p class="relay-place-lead">2026年12月22日は、冬至。</p><p>一年でいちばん夜が長い日に、神田明神でとおまさんの音楽を聴けたことも、私たちにとって特別な思い出です。</p><p>神田明神の正式名称は「神田神社」。神田・日本橋・秋葉原・大手町・丸の内など、108町会の氏神様として長く親しまれてきました。</p><p>ライブが開かれたのは、神田明神文化交流館2階の「神田明神ホール」です。</p><div class="relay-place-sources">${external('https://eco.mtk.nao.ac.jp/koyomi/yoko/2026/rekiyou262.html','冬至の日付：国立天文台','relay-source-link')}${external('https://www.kandamyoujin.or.jp/profile/','神田明神について（公式）','relay-source-link')}${external('https://myoujin-hall.jp/access/','会場へのアクセス（公式）','relay-source-link')}</div></div>
    <div class="relay-place-gallery" data-photo-gallery><figure>${photoLink('kanda-myojin-sakura','桜の花と神田明神の朱色の門',1600,1200)}<figcaption>桜の季節の神田明神</figcaption></figure><figure>${photoLink('kanda-myojin-grounds','青空の下、参拝客が行き交う神田明神の境内',1600,1200)}<figcaption>青空の下の神田明神</figcaption></figure></div>
  </div></section>
  <section class="container relay-finish"><p>ひとことから、ひとりから。</p><h2>次のバトン、どうぞ！</h2><p>あの夜、どの瞬間が忘れられない？</p><a class="button relay-button" href="#relay-template">感想を書いてみる</a><p class="relay-small">主催：TOMA推し活部<br>ファンによる自主企画です。公演・アーティスト公式の企画とは運営が異なります。</p><a class="relay-text-link" href="/schedule/">これからの予定に戻る</a></section>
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
