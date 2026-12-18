import {eventIsCurrent} from '../public/assets/event-dates.js';
import {relayTalks} from './relay-talks.mjs';

export const RELAY_START = '2026-12-04';
export const RELAY_DAY = '2026-12-22';
export const RELAY_PATH = '/schedule/toma-relay/';
export const RELAY_GROUP = 'https://www.facebook.com/groups/535284548917832';
const official = 'https://ameblo.jp/tomastaff/entry-12982479438.html';
const photoSource = 'https://ameblo.jp/tomastaff/entry-12976041992.html';
const setlist = 'https://www.youtube.com/playlist?list=PLevU-_lUN2oY';
const setlistCreator = 'https://www.youtube.com/@hitakami2222';
const tags = '#TOMA楽しみリレー #WHITEBURN5 #總水とおま #神田明神';
const relayUrl = `https://toma-oshikatsubu.pages.dev${RELAY_PATH}`;
const postFooter = `<p class="relay-tags" translate="no">${tags}</p><p class="relay-post-guide">ライブの楽しみをつなぐ「TOMA楽しみリレー」<br>参加方法はこちら👇<br><span translate="no">${relayUrl}</span></p>`;
const external = (href,label,cls='button',category='') => `<a${category ? ` data-analytics-category="${category}"` : ''} class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only">（外部サイト・新しいタブ）</span></a>`;
const copy = id => `<button type="button" class="relay-copy" data-relay-copy="${id}" hidden>この文をコピー</button>`;
const post = (id,paragraphs) => `<div class="relay-post-text" id="${id}">${paragraphs.map(p=>`<p>${p}</p>`).join('')}${postFooter}</div>`;
const baton = '次のバトン、どうぞ！ 12/22、あなたは何が楽しみ？';
const photoCaption = () => `<figcaption><a href="${photoSource}" target="_blank" rel="noopener noreferrer">WHITEBURN 3のライブより<span class="sr-only">（公式スタッフブログ・新しいタブ）</span></a><span translate="no">撮影：松谷亮志</span></figcaption>`;

export function relayEntrance(now=Date.now()) {
  if (!eventIsCurrent(RELAY_DAY,now)) return '';
  return `<section class="container relay-entrance" id="fan-projects" data-event-date="${RELAY_DAY}" aria-labelledby="relay-entrance-title">
    <div><p class="relay-kicker">TOMA推し活部・ファン主催企画</p><p class="relay-entrance-name">TOMA楽しみリレー</p><h2 id="relay-entrance-title">12/22、あなたは<br>何が楽しみ？</h2><p>会場へ行く人も、おうちで観る人も、気になっている人も。<br>あなたの「楽しみ」を、ひとことからつなぎませんか。</p><a href="${RELAY_PATH}" class="button relay-button">特設ページ・投稿例を見る</a></div>
    <div class="relay-entrance-note"><span class="relay-note-mark" aria-hidden="true">“</span><p>最初の一音が楽しみ！</p><span class="relay-note-divider" aria-hidden="true">✦</span><p>つないでくれて、<br>ありがとう。</p><small><time datetime="${RELAY_START}">2026.12.04</time> START<br>WHITEBURN 5 · 12.22</small></div>
  </section>`;
}

export function relayPage(now=Date.now()) {
  return `<div class="relay-page">
  <nav class="container relay-breadcrumb" aria-label="パンくず"><a href="/schedule/">これからの予定</a><span aria-hidden="true">/</span><span>TOMA楽しみリレー</span></nav>
  <section class="container relay-hero" aria-labelledby="relay-title">
    <div class="relay-event-copy"><p class="relay-artist">總水とおまの音楽プロジェクト</p><p class="relay-project">超次元トリッパー☆イシュタール</p><p class="relay-event-series" translate="no">TOMA LIVE 2026</p><h1 id="relay-title" translate="no">WHITEBURN <span>5</span></h1><div class="relay-event-details"><p class="relay-event-date"><time datetime="2026-12-22">2026.12.22（火）</time><span class="relay-season">冬至</span></p><p>東京・神田明神ホール</p></div></div>
    <figure class="relay-live-photo relay-main-photo"><img src="/assets/relay/whiteburn-3-performance.png" alt="二人の出演者が並ぶ、色鮮やかな照明のライブステージ" width="800" height="533" fetchpriority="high">${photoCaption()}<a class="relay-digest-link" href="#relay-digest">ライブの雰囲気をDigestで見る</a><br><a class="relay-digest-link" href="#relay-talks">とおまさんとファンの対談を見る</a><br><a class="relay-digest-link" href="#relay-stream">12/16 21:00の公式配信を見る</a><br><a class="relay-digest-link" href="#relay-setlist">12/22のセットリストを聴く</a></figure>
    <div class="relay-invitation"><p class="relay-kicker">TOMA推し活部・ファン参加企画</p><h2>TOMA楽しみリレー</h2><p class="relay-invitation-lead">このライブ、あなたは何が楽しみ？</p><p>12/22のライブに向けて、あなたの「楽しみ」をひとこと。<br>会場で聴く人も、おうちから観る人も、一緒につなごう。</p><div class="relay-actions"><a class="button relay-button" href="#how-to">リレーに参加する</a>${external(official,'公演・チケット情報','relay-text-link')}</div></div>
  </section>
  <div class="relay-dateband"><div class="container"><p><b>2026.12.04 FRI</b><span>スタート</span><i aria-hidden="true">—</i><b>12.22 TUE</b><span>開演前まで</span></p><p>WHITEBURN 5 · 神田明神ホールへ、楽しみをつなごう。</p></div></div>
  <section class="container relay-section relay-live-preview" id="relay-digest" aria-labelledby="relay-digest-title"><div class="relay-heading"><p class="relay-kicker">まずは、ライブの雰囲気から。</p><h2 id="relay-digest-title">音にふれて、楽しみを見つけよう。</h2><p>WHITEBURN 4の公式ダイジェストと、WHITEBURN 3のライブ写真。<br>12/22の「WHITEBURN 5」を待つ間に、ライブの空気をひと足先に。</p></div><div class="relay-media-grid"><div class="relay-digest-video"><div class="youtube-player"><iframe translate="no" src="https://www.youtube-nocookie.com/embed/tKrLZ7mfVF8?autoplay=0&amp;playsinline=1" title="TOMA LIVE「WHITEBURN」④　Digest" width="560" height="315" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="relay-video-title" translate="no">TOMA LIVE「WHITEBURN」④　Digest</p>${external('https://www.youtube.com/watch?v=tKrLZ7mfVF8','YouTubeでダイジェストを見る','relay-text-link','official_youtube')}</div><figure class="relay-live-photo"><img src="/assets/relay/whiteburn-3-stage.png" alt="赤い照明のライブステージと、手を上げる観客のシルエット" width="800" height="533" loading="lazy">${photoCaption()}</figure></div><p class="relay-preview-note">好きな一曲。初めて会場に入る瞬間。配信をつなぐ時間。<br>あなたの「楽しみ」が、リレーのバトンになります。</p><p class="relay-closed" data-relay-closed ${eventIsCurrent(RELAY_DAY,now)?'hidden':''}>このリレーの募集期間は終了しました。つないでくれた皆さん、ありがとう！ 投稿例と思い出のページとして残しています。</p></section>
  ${relayTalks()}
  <section class="container relay-stream" id="relay-stream" aria-labelledby="relay-stream-title">
    <div class="relay-stream-copy"><p class="relay-kicker">12月22日を、もっと楽しみに。</p><h2 id="relay-stream-title">とおまさんが語る、WHITEBURN5。</h2>
      <p class="relay-stream-date"><span>配信日時</span><time datetime="2026-12-16T21:00:00+09:00">2026.12.16（水）21:00</time><small>日本時間</small></p>
      <p>12月22日の「WHITEBURN5」について、とおまさんご本人がお話しする配信です。ライブを迎える前に、当日への想いを一緒に聞いてみませんか。</p>
      <p class="relay-stream-channel"><span>配信チャンネル：</span><span translate="no">總水とおま</span></p>
      ${external('https://www.youtube.com/watch?v=yBVoN2AkfwU','YouTubeで配信ページを開く','button relay-button','official_youtube')}
    </div>
    <div class="relay-stream-video"><div class="youtube-player"><iframe translate="no" src="https://www.youtube-nocookie.com/embed/yBVoN2AkfwU?autoplay=0&amp;playsinline=1" title="12月22日「WHITEBURN5」暁の出航に祝杯を！" width="560" height="315" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="relay-video-title" translate="no">12月22日「WHITEBURN5」暁の出航に祝杯を！</p><a class="relay-text-link" href="#relay-stream">この配信案内へのリンク</a></div>
  </section>
  <section class="container relay-stream relay-setlist" id="relay-setlist" aria-labelledby="relay-setlist-title">
    <div class="relay-stream-copy"><p class="relay-kicker">ファンがつないだ、予習プレイリスト。</p><h2 id="relay-setlist-title">12/22の曲を、ひと足先に。</h2>
      <p>とおまさんの配信で公開された12/22のセットリストを、ひたかみさんがYouTubeのプレイリストにまとめてくださいました。</p>
      <p>当日を思い浮かべながら聴いてみると、「この曲が楽しみ！」が見つかるかもしれません。</p>
      <p class="relay-stream-channel"><span>プレイリスト作成：</span>${external(setlistCreator,'<span translate="no">ひたかみ（@hitakami2222）</span>','relay-text-link')}</p>
      ${external(setlist,'セットリストをYouTubeで聴く','button relay-button')}
    </div>
    <div class="relay-stream-video"><div class="youtube-player"><iframe translate="no" src="https://www.youtube-nocookie.com/embed/videoseries?list=PLevU-_lUN2oY&amp;autoplay=0&amp;playsinline=1" title="WHITEBURN５セットリスト" width="560" height="315" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="relay-video-title" translate="no">WHITEBURN５セットリスト</p><a class="relay-text-link" href="#relay-setlist">このプレイリスト案内へのリンク</a></div>
  </section>
  <section class="relay-place-section" aria-labelledby="relay-place-title"><div class="container relay-place">
    <div class="relay-place-copy"><p class="relay-kicker">この日、この場所で。</p><h2 id="relay-place-title">冬至の日に、<br>神田明神で音に出会う。</h2><p class="relay-place-lead">2026年12月22日は、冬至。</p><p>季節が巡る節目に、歴史ある場所でとおまさんの音楽を味わう。その重なりにも、私たち推し活部は特別な楽しみを感じています。</p><p>神田明神の正式名称は「神田神社」。神田・日本橋・秋葉原・大手町・丸の内など、108町会の氏神様として長く親しまれてきました。</p><p>当日の会場は、神田明神文化交流館2階の「神田明神ホール」です。</p><div class="relay-place-sources">${external('https://eco.mtk.nao.ac.jp/koyomi/yoko/2026/rekiyou262.html','冬至の日付：国立天文台','relay-source-link')}${external('https://www.kandamyoujin.or.jp/profile/','神田明神について（公式）','relay-source-link')}${external('https://myoujin-hall.jp/access/','会場へのアクセス（公式）','relay-source-link')}</div></div>
    <div class="relay-place-gallery"><figure><img src="/assets/relay/kanda-myojin-sakura.jpg" alt="桜の花と神田明神の朱色の門" width="1600" height="1200" loading="lazy"><figcaption>桜の季節の神田明神</figcaption></figure><figure><img src="/assets/relay/kanda-myojin-grounds.jpg" alt="青空の下、参拝客が行き交う神田明神の境内" width="1600" height="1200" loading="lazy"><figcaption>青空の下の神田明神</figcaption></figure></div>
  </div></section>
  <section class="container relay-section" id="how-to"><div class="relay-heading"><p class="relay-kicker">HOW TO JOIN</p><h2>バトンは、誰でも受け取れます。</h2><p>指名や、次の人へのお願いは必要ありません。自分のペースでどうぞ。</p></div><ol class="relay-steps">
    <li><span class="relay-step-icon" aria-hidden="true">♡</span><h3>楽しみを、ひとつ。</h3><p>「12/22、私はこれが楽しみ」を考えてみよう。ひとことでも、じっくり書いても。</p></li>
    <li><span class="relay-step-icon" aria-hidden="true">✎</span><h3>いつもの場所に投稿。</h3><p>Facebook、アメブロ、X、Instagram、TikTokなどで、問いかけと共通タグを添えて。</p></li>
    <li><span class="relay-step-icon" aria-hidden="true">✦</span><h3>「ありがとう」で、つなぐ。</h3><p>見かけた投稿に返信したり、引用したり。「私も楽しみ！」だけでも、うれしいバトンです。</p></li>
  </ol><div class="relay-post-preview" aria-label="楽しみとありがとうがつながる投稿の見本"><p class="relay-art-label">こんなふうに、つながっていく。</p><div class="relay-paper relay-paper-one"><span>投稿の見本</span><p>歌を生で聴けるのが<br><strong>楽しみ！</strong></p><small translate="no">${tags}</small></div><div class="relay-paper relay-paper-two"><span>返信の見本</span><p>つないでくれて<br><strong>ありがとう！</strong></p><small>私も、その瞬間が楽しみ。</small></div><p class="relay-art-footer">あなたの言葉で、次の人へ。</p></div></section>
  <section class="container relay-template" aria-labelledby="template-title"><div><p class="relay-kicker">まずは、この形から。</p><h2 id="template-title">ひとことを入れるだけ。</h2><p>コピーして、角かっこの部分をあなたの言葉に。<br>文章の長さも、語り口も自由です。</p></div><div class="relay-template-paper">${post('relay-template',['バトン受け取った！🙌','12/22、私はこれが楽しみ → ［あなたのひとこと］',baton])}${copy('relay-template')}</div></section>
  <section class="container relay-section" id="examples"><div class="relay-heading"><p class="relay-kicker">FIND YOUR WORDS</p><h2>あなたらしい、つなぎ方。</h2><p>短くても、長くても。写真があっても、なくても。</p><p class="relay-example-note">以下はすべて投稿・返信の見本です。実際の参加者の投稿ではありません。気に入った表現を、あなたの気持ちに合わせて変えてください。</p></div>
  <div class="relay-example-grid">
    <article class="relay-example"><p class="relay-example-kind">短文で、気軽に</p><h3>最初の一音が、楽しみ。</h3>${post('relay-short',['バトン受け取った！🙌','12/22、私はこれが楽しみ → 最初の一音で、会場の空気が変わる瞬間！',baton])}${copy('relay-short')}</article>
    <article class="relay-example relay-example-lilac"><p class="relay-example-kind">初めての参加なら</p><h3>ドキドキも、そのまま。</h3>${post('relay-first',['バトン受け取った！🙌','12/22、私はこれが楽しみ → とおまさんの歌を、初めて生で聴けること。ひとりで参加するので少しドキドキ。でも、会場で同じ「好き」の人に会えたらうれしいな。',baton])}${copy('relay-first')}</article>
    <article class="relay-example relay-example-photo"><figure><img src="/assets/relay/home-stream.jpg" alt="温かい飲みものとおやつ、パソコンを用意して配信を待つ部屋のイメージ" width="1200" height="800" loading="lazy"><figcaption>写真付き投稿のイメージ（AI生成）</figcaption></figure><div class="relay-example-photo-body"><p class="relay-example-kind">写真＋ひとこと</p><h3>おうち組も、一緒に。</h3>${post('relay-home',['バトン受け取った！🙌','12/22、私はこれが楽しみ → 好きな飲みものとおやつを用意して、配信の最初の音を待つ時間。場所は離れていても、みんなと同じライブを楽しめるのがうれしい！',baton])}${copy('relay-home')}<p class="relay-photo-tip">写真のヒント：マグカップ、お出かけの支度、好きな景色。自分で撮った日常の1枚で十分です。</p></div></article>
    <article class="relay-example relay-example-long"><p class="relay-example-kind">長文で、じっくり</p><h3>楽しみにしている理由も、<br>ひとつのバトン。</h3>${post('relay-long',['バトン受け取った！🙌','12/22、私はこれが楽しみ。','予定にライブの日を書き込んでから、いつもの毎日にも少し楽しみが増えました。「あと少しであの音を聴けるんだ」と思うと、なんだか足取りまで軽くなる。','当日は、歌をじっくり聴く時間も、思わず体が動く瞬間も、一緒に行く人と顔を見合わせる時間も、まるごと味わいたいです。帰り道にどんな話をしているのかな。それも、今から楽しみ。','皆さんの「これが楽しみ」も読んでみたいです。会場からも、おうちからも、一緒に12/22を迎えましょう。',baton])}${copy('relay-long')}</article>
    <article class="relay-example relay-example-sage"><p class="relay-example-kind">気になっている人も</p><h3>「ちょっと気になる」から。</h3>${post('relay-curious',['バトン受け取った！🙌','12/22、私はこれが楽しみ → みんなの投稿から、ライブのわくわくを分けてもらうこと。まだ参加は考え中だけど、とおまさんの音楽をもう少し聴いてみたい！',baton])}${copy('relay-curious')}</article>
    <article class="relay-example"><p class="relay-example-kind">写真や短い動画と一緒に</p><h3>いつもの風景に、楽しみを。</h3>${post('relay-scenery',['バトン受け取った！🙌','12/22、私はこれが楽しみ → ライブの日のお出かけ。何を着て行こうかな、と考える時間からもう楽しい。今日は帰り道の空を1枚。皆さんは、どんなふうに当日を待っていますか？',baton])}${copy('relay-scenery')}</article>
  </div><p class="relay-care">写真は、ご自身で撮ったものや掲載してよいものを。チケットのQRコード・住所などが写り込まないよう、投稿前にひと目確認してください。</p></section>
  <section class="relay-thanks"><div class="container relay-thanks-grid"><div><p class="relay-kicker">PASS IT WITH THANKS</p><h2>「つないでくれて、<br>ありがとう。」</h2><p>投稿を見つけたら、ひとこと返してみませんか。<br>お礼も、共感も、次の楽しみにつながります。</p><p class="relay-example-note">返信の見本です。コメントは、それぞれのSNSで。</p></div><div class="relay-conversation"><div class="relay-conversation-post"><small>投稿の見本</small><p>ひとりで初参加。<br>歌を生で聴けるのが楽しみ！</p></div><div class="relay-reply"><span aria-hidden="true">♡</span><div><p id="relay-thanks-one">つないでくれてありがとう🙌<br>そのドキドキも、楽しみも、バトン受け取りました！</p>${copy('relay-thanks-one')}</div></div><div class="relay-reply"><span aria-hidden="true">✦</span><div><p id="relay-thanks-two">私も、最初の一音が楽しみ！<br>投稿を読んで、ますます待ち遠しくなりました。ありがとう！</p>${copy('relay-thanks-two')}</div></div><div class="relay-reply"><span aria-hidden="true">♫</span><div><p id="relay-thanks-three">おうち組からも、バトン受け取った！<br>一緒に楽しもうね。つないでくれてありがとう。</p>${copy('relay-thanks-three')}</div></div></div></div></section>
  <section class="container relay-section relay-gather" id="gather"><div>
    <p class="relay-kicker">「つないだよ！」が集まる場所。</p><h2>Facebookにも、<br>バトンを持ち寄ろう。</h2>
    <p>集合先の「TOMA推し活project」は、推し活部のメンバー向けFacebookグループです。</p>
    <h3 class="relay-member-heading">すでに入部している方</h3>
    <p>グループを開いて、企画の固定投稿にひとことコメントで参加できます。</p>
    <p>アメブロやほかのSNSで書いた方は、「アメブロでつないだよ🙌」と記事のリンクを添えて。見つけた人も「見たよ！」「私も！」を気軽にどうぞ。</p>
    ${external(RELAY_GROUP,'Facebookの集合場所へ','button relay-button')}
    <p class="relay-small">Facebookへのログインが必要です。企画の固定投稿は、グループ内でご確認ください。</p>
    <section class="relay-join" aria-labelledby="relay-join-title"><h3 id="relay-join-title">まだ入部していない方へ</h3>
      <p>一緒に「好き」を話せる仲間に出会いませんか。Facebookグループへの参加には、まず推し活部への入部が必要です。</p>
      <p>入部対象は、とおまさんのライブに参加したことがある方。会場・オンライン配信のどちらも対象です。</p>
      <a class="button button-outline" href="/club/#join">入部のご案内・申し込みへ</a>
      <p class="relay-small">リレーは、入部前でもいつものSNSから参加できます。</p>
    </section>
  </div><aside class="relay-platform-note"><h3>いつもの場所で、大丈夫。</h3><dl><div><dt>Facebook</dt><dd>部員の方はグループでコメント。自分のタイムラインへの投稿でも。</dd></div><div><dt>アメブロ</dt><dd>記事にひとこと。共通タグは投稿画面のハッシュタグ設定へ。</dd></div><div><dt>X</dt><dd>ひとことポスト。見かけた投稿を引用してつないでも。</dd></div><div><dt>Instagram / TikTok</dt><dd>写真や短い動画に、自分の言葉と共通タグを添えて。</dd></div></dl></aside></section>
  <section class="container relay-live"><div><p class="relay-kicker">楽しみがふくらんだら。</p><h2>12月22日、WHITEBURN 5。</h2><p>東京・神田明神ホール。会場での参加、オンライン配信など、<br>公演とチケットの最新情報は公式の案内をご確認ください。</p>${external(official,'公式の公演・チケット案内へ','button button-outline')}</div><div class="relay-live-date" aria-hidden="true"><span>DECEMBER</span><strong>22</strong><small>2026 · TUESDAY</small></div></section>
  <section class="container relay-finish"><p>ひとことから、ひとりから。</p><h2>次のバトン、どうぞ！</h2><p>12/22、あなたは何が楽しみ？</p><a class="button relay-button" href="#relay-template">投稿文のひな形に戻る</a><p class="relay-small">主催：TOMA推し活部<br>ファンによる自主企画です。公演・アーティスト公式の企画とは運営が異なります。</p><a class="relay-text-link" href="/schedule/">これからの予定に戻る</a></section>
  <p class="sr-only" role="status" aria-live="polite" data-relay-copy-status></p>
  </div>`;
}
