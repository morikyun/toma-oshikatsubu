import {eventIsCurrent} from '../public/assets/event-dates.js';

const talks = [
  {
    id: 'sHjHsOp_QOs',
    theme: 'ライブの流れを知る',
    heading: 'ここまでのWHITEBURNと、12/22。',
    host: 'REINA × 總水とおま',
    channel: 'amo',
    title: '【必見】冬至12/22 神田明神ライブの見どころと振り返り | REINA×總水とおま',
    duration: '約54分',
    description: '5月から続いてきたWHITEBURNを、REINAさんと振り返る対談。ツアーの歩みと、冬至のライブに込めた想いを、とおまさん自身の言葉で聞けます。',
  },
  {
    id: 'sdBXp4BSVK4',
    theme: 'ステージの裏側をのぞく',
    heading: '衣装も、ヘアメイクも、楽しみに。',
    host: 'おおいしきみえ × 總水とおま',
    channel: 'おおいしきみえ「мαйια ΤαΙΚ」',
    title: '【大公開】總水とおまの美の秘密！18cmヒールの裏側から驚きのヘアメイク技術まで',
    duration: '約28分',
    description: '衣装の工夫や18cmヒール、ヘアメイク、ステージを支える人たちのこと。おおいしきみえさんとの会話から、当日に注目したいところが増えていきます。',
  },
  {
    id: 'SYbjVdHorok',
    theme: '物語の世界にふれる',
    heading: 'イシュタール号の艦長、レアって？',
    host: 'もりさきみさと × 總水とおま',
    channel: 'もりさきみさと',
    title: 'レアとの接触で地球の創生に関わっていたことを思い出す人、続出！？',
    duration: '約42分',
    description: '物語に登場する「レア」は、どんな存在？ もりさきみさとさんが、レアの呼び名や役割、とおまさんとの関わりを聞いていきます。ライブの世界観をもう少し知りたい方に。',
  },
  {
    id: 'ShJJuqV7ZM8',
    theme: '新曲と当日への想いを聞く',
    heading: '新しい歌と、一緒につくるライブ。',
    host: '黒川宇宙研究所 × 總水とおま',
    channel: '黒川宇宙研究所',
    title: '【頑張ってきたから!?】強力な宇宙の推し活！新時代の脳へ！ついに１２月２２日に才能開花！',
    duration: '約41分',
    description: '黒川宇宙研究所で、新曲の歌詞に込めた想いや、神田明神でライブを開くことについて語る対談。みんなで一緒につくるライブを、どんな気持ちで迎えたいか考えるきっかけに。',
  },
  {
    id: 'BF1RkH7axSI',
    theme: '冬至のライブを、もう少し深く',
    heading: 'タロットでひもとく、12月22日。',
    host: '阿川紫音 × 總水とおま',
    channel: '阿川紫音『シオンの花』',
    title: 'とおまのお題、タロットカードに聞いてみた！12/22神田明神WHITEBURN５✨總水とおまさんゲストにお迎えしてお送りします！',
    duration: '約47分',
    description: '阿川紫音さんが引いた「太陽」のカードから、冬至の「反転」と新曲の歌詞がつながります。最後は、ライブの後に何をするといいか、ふたりでカードに聞いてみます。',
  },
  {
    id: 'cOYiRnBSyMY',
    theme: 'イシュタールの原点をたどる',
    heading: 'バンド名を考えていたら、宇宙船？',
    host: 'いずみchannel × 總水とおま',
    channel: 'いずみchannel',
    title: '【イシュタール特別編】總水とおまが語る知られざる関係性！イシュタールとの出会い、そしてこれから始まる新たな世界',
    duration: '約50分',
    description: 'いずみさんが、とおまさんとイシュタールの出会いや、CDづくりを支えた仲間のことを聞きます。最後には、ライブ前にみんなで集まる「プレへそ」のお誘いも。',
  },
  {
    id: 'UuOXFnvIJWE',
    theme: '音楽の原点と未来を聞く',
    heading: 'ライブの音を、足の裏で感じる？',
    host: '村田有理子（YURICOMOON） × 總水とおま',
    channel: 'yuricomoon',
    title: '總水とおま特別インタビュー｜音楽で時代を創る。音楽活動の原点と描く未来',
    duration: '約46分',
    description: 'リハーサルを終えたとおまさんが、演奏と息を合わせる映像チームのことや、会場で試してほしい音の楽しみ方を語ります。音楽活動の原点や、子どもたちへの願いも。',
  },
];

const esc = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function relayTalks({pickup=false,now=Date.now()}={}) {
  if(pickup&&!eventIsCurrent('2026-12-22',now))return '';
  return `<section class="container relay-section relay-talks${pickup?' relay-pickup':''}" id="relay-talks"${pickup?' data-event-date="2026-12-22" hidden':''} aria-labelledby="relay-talks-title">
    <div class="relay-heading">
      <p class="relay-kicker">${pickup?'PICK UP · 12/22のライブに向けて':'音の次は、とおまさんの言葉から。'}</p>
      <h2 id="relay-talks-title">${pickup?`總水とおまさん出演の、${talks.length}つの対談。`:'話を聞くと、<br>ライブがもっと楽しみに。'}</h2>
      <p>ファンのYouTubeに、とおまさんがゲスト出演。<br>ライブの背景や舞台裏を知ると、当日に出会う音や景色も、少し違って感じられるかもしれません。</p>
      <p class="relay-talk-choice">ツアーの歩みや舞台裏、新曲、冬至、イシュタールとの出会い、そして音楽の原点。気になる1本から、どうぞ。</p>
      <div class="relay-talk-share">
        <a class="relay-text-link" href="https://www.youtube.com/playlist?list=PLOvdTKaDamrs" target="_blank" rel="noopener noreferrer">YouTube再生リスト（対談${talks.length}本＋当日の楽しみ方）<span class="sr-only">（外部サイト・新しいタブ）</span></a>
        <a class="relay-text-link" href="#relay-talks">この動画紹介へのリンク</a><button type="button" class="relay-copy" data-relay-share hidden>URLをコピー</button><span class="relay-talk-share-status" data-relay-share-status role="status" aria-live="polite"></span>
      </div>
    </div>
    <div class="relay-talk-toolbar"><p>左右に送って、気になる対談を選べます。</p><div class="relay-talk-controls" data-relay-slider-controls hidden><button type="button" data-relay-prev aria-label="前の動画へ" aria-controls="relay-talk-track" disabled><span aria-hidden="true">←</span></button><button type="button" data-relay-next aria-label="次の動画へ" aria-controls="relay-talk-track"><span aria-hidden="true">→</span></button></div></div>
    <div class="relay-talk-slider" id="relay-talk-track" data-relay-slider tabindex="0" role="region" aria-label="とおまさんとの対談動画。左右にスクロールできます。">
      ${talks.map((talk,index)=>`<article class="relay-talk-card" data-analytics-fan-channel="${esc(talk.channel)}" aria-labelledby="relay-talk-${talk.id}">
        <div class="relay-talk-heading"><p class="relay-talk-theme"><span aria-hidden="true">0${index+1}</span>${esc(talk.theme)}</p><h3 id="relay-talk-${talk.id}">${esc(talk.heading)}</h3><p class="relay-talk-host" translate="no">${esc(talk.host)}</p></div>
        <div class="youtube-player"><iframe translate="no" src="https://www.youtube-nocookie.com/embed/${talk.id}?autoplay=0&amp;playsinline=1" title="${esc(talk.title)}" width="560" height="315" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
        <div class="relay-talk-body"><p>${esc(talk.description)}</p><div class="relay-talk-footer"><a class="relay-text-link" href="https://www.youtube.com/watch?v=${talk.id}" target="_blank" rel="noopener noreferrer">YouTubeでこの対談を見る<span class="sr-only">（外部サイト・新しいタブ）</span></a><span class="relay-talk-duration">${esc(talk.duration)}</span></div></div>
      </article>`).join('')}
    </div>
    ${pickup?'<p class="relay-pickup-link"><a class="relay-text-link" href="/schedule/toma-relay/">TOMA楽しみリレーの特設ページへ <span aria-hidden="true">→</span></a></p>':'<div class="relay-talk-baton"><div><p class="relay-kicker">見つけた楽しみを、次のバトンに。</p><h3>見て、何が楽しみになりましたか？</h3><p>「衣装にも注目してみたい」「新曲を聴くのが楽しみ」。<br>動画からふくらんだ気持ちも、あなたらしいリレーのひとことに。</p></div><a class="button relay-button" href="#how-to">この楽しみを、リレーにつなぐ</a></div>'}
  </section>`;
}
