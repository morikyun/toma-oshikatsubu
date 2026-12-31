import {eventIsCurrent} from '../public/assets/event-dates.js';

export const KAMIMUSUHI_DAY = '2027-01-11';
const stream = 'https://www.youtube.com/watch?v=dcQ7wrlgCEw';
const external = (url,label,cls='text-link') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span><span class="sr-only">（外部サイト・新しいタブ）</span></a>`;

// Summaries of the official talk on 2026-12-30. Seconds point to where each topic starts.
const topics = [
  {time:'14:38',seconds:878,title:'1月11日は、どんな日？',text:'さゆりさんが四柱推命で読み解くと、新しいことを始めるのに向く日。感性を生かし、冒険を楽しみ、ご先祖さまとのつながりを感じる日でもあるそうです。'},
  {time:'21:39',seconds:1299,title:'とおまさんが受け取ったメッセージ',text:'「1」が並ぶこの日は、鏡開きで成人の日。まず、今生きていることを祝う。そして、受け継いだ命で何を生み出し、未来へ手渡すのか。そんな思いで曲目を決めたそうです。'},
  {time:'32:51',seconds:1971,title:'命の流れをたどる、曲の並び',text:'命の大元から、命の未来へ。これまで歌ってきた曲も、今回はいつもと違う並びで届けられます。'},
  {time:'49:27',seconds:2967,title:'糸満という場所',text:'優花さんは、糸満は遠い昔、ご先祖さまたちが日本へ入ってきた場所のひとつかもしれないと想像します。集まる人どうしにも、ご先祖さまのご縁があるかもしれません。'}
];

export function kamimusuhiFeature(now=Date.now()) {
  if(!eventIsCurrent(KAMIMUSUHI_DAY,now))return '';
  return `<section class="container kamimusuhi-feature" id="kamimusuhi-okinawa" aria-labelledby="kamimusuhi-title" data-event-date="${KAMIMUSUHI_DAY}" hidden>
    <div class="kamimusuhi-main">
      <div>
        <p class="kamimusuhi-label">特集・カミムスヒ Live in 沖縄</p>
        <h2 id="kamimusuhi-title" translate="no">八千代むすび</h2>
        <p class="kamimusuhi-lead">受け継いだ命に感謝し、全世界の平和を祈って歌う。</p>
        <p>總水とおまさんと油川さゆりさんのユニット「カミムスヒ」。2027年最初のライブは、沖縄・糸満で開かれます。ご先祖さまへの思いも込めた、特別な一日です。</p>
        <div class="kamimusuhi-actions">
          ${external('https://ameblo.jp/tomastaff/entry-12987631423.html','公式ブログで詳細・チケットを見る','button')}
          ${external(stream,'12月30日の配信を見る')}
        </div>
      </div>
      <dl>
        <div><dt>日時</dt><dd><time datetime="2027-01-11T13:00:00+09:00">2027年1月11日（月・祝）13:00開演</time><small>12:00開場／15:30終演予定（日本時間）</small></dd></div>
        <div><dt>会場</dt><dd>くくる糸満 大ホール<small>沖縄県糸満市</small></dd></div>
        <div><dt>出演</dt><dd><span translate="no">カミムスヒ／優花／MAYURA∞三界</span><small>舞手の皆さんも出演します。</small></dd></div>
        <div><dt>料金</dt><dd>6,600円（税込）<small>TOMA BOX会員・むすび会員は5,500円（税込）</small></dd></div>
        <div><dt>参加方法</dt><dd>会場での参加のみ<small>オンライン配信はありません。</small></dd></div>
      </dl>
    </div>
    <div class="kamimusuhi-talk">
      <h3>配信で語られた、4つのこと。</h3>
      <p>12月30日の配信で、カミムスヒのおふたりと優花さん、MAYURA∞三界さんが公演への思いを語りました。時間を押すと、その場面から見られます。</p>
      <ul>${topics.map(({time,seconds,title,text})=>`
        <li><h4>${title}</h4><p>${text}</p>${external(`${stream}&amp;t=${seconds}s`,`<span aria-hidden="true">▶</span> <span translate="no">${time}</span> <span>から見る</span>`)}</li>`).join('')}
      </ul>
    </div>
    <div class="kamimusuhi-more">
      <p>前日の1月10日（日）には、公演に参加する方を対象に、カミムスヒと巡るバスツアーも予定されています。定員になり次第、受付終了です。最新の状況は公式ブログでご確認ください。</p>
      ${external('https://ameblo.jp/tomastaff/entry-12980393497.html','優花さん・MAYURA∞三界さんの紹介を見る')}
    </div>
  </section>`;
}
