import {eventIsCurrent} from '../public/assets/event-dates.js';
import {eventSymbol,liveEventRows,liveEventStatus,showTermLink,showTerms,WAKAYAMA_DATE} from '../public/assets/live-event-views.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external = (url,label,cls='text-link') => `<a class="${cls}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span><span class="sr-only">（外部サイト・新しいタブ）</span></a>`;
const weekday = date => new Intl.DateTimeFormat('ja-JP',{weekday:'short',timeZone:'Asia/Tokyo'}).format(new Date(date+'T12:00:00+09:00'));

export function countdownToma(now=Date.now()) {
  const deadline='2026-12-30';
  const end='2027-01-01T00:15:00+09:00';
  if(now>=Date.parse(end))return '';
  return `<section class="container countdown-toma" id="countdown-toma" aria-labelledby="countdown-title" data-event-until="${end}" hidden>
    <div class="countdown-show">
      <p class="countdown-label"><span>年越し配信特集</span> <span>2026 → 2027</span></p>
      <h2 id="countdown-title" translate="no">COUNT DOWN TOMA！</h2>
      <p class="countdown-time"><time datetime="2026-12-31T23:30:00+09:00">12月31日（木）23:30</time> <span>〜 <time datetime="${end}">1月1日（金）0:15</time></span></p>
      <p class="countdown-note">日本時間・予定／どなたでも無料</p>
      <p>大みそかの夜、とおまさんと一緒に年を越しませんか？<br>視聴用のURLは後日発表されます。</p>
      ${external('https://ameblo.jp/tomastaff/entry-12988368876.html','公式スタッフブログで詳細を見る')}
    </div>
    <div class="countdown-bell">
      <h3><svg aria-hidden="true" viewBox="0 0 54 52" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="26" cy="7" r="3"/><path d="M12 33v-9a14 14 0 0 1 28 0v9l4 7H8zM12 33h28M13 21h26M21 41a5 5 0 0 0 10 0"/>
        <path d="M26 24v6m-3-3h6M6 10v8m-4-4h8M46 4v10m-5-5h10M45 22l3 3m-3 4 5 2"/>
      </svg><span>特別企画「とおまの鐘」</span></h3>
      <p>「とおまさんに、こんなことをやってほしい！」あなたのアイデアや、一緒に叶えたい夢を、配信中にとおまさんが審査します。</p>
      ${eventIsCurrent(deadline,now)?`<div class="countdown-entry" data-event-date="${deadline}" hidden>
        <p><strong>応募締切</strong> <time datetime="${deadline}T23:59:00+09:00">12月30日（水）23:59（日本時間）</time></p>
        ${external('https://forms.gle/UthCv34D8wFpUQDL6','アイデアを応募する','button')}
      </div>`:''}
    </div>
  </section>`;
}

function liveTermDialogs(termIndex) {
  // Include all supported terms so newly fetched concerts can use the same dialogs.
  return Object.entries(showTerms).flatMap(([key,ids])=>ids.map(id=>{
    const term=termIndex.get(id);
    if(!term)return '';
    return `<dialog class="live-note" id="live-note-${id}" aria-labelledby="live-note-${id}-title">
      <div class="live-note-body">
        <form method="dialog" class="live-note-top">
          <span>ことばの案内帳</span>
          <button type="submit" autofocus>閉じる <span aria-hidden="true">×</span></button>
        </form>
        <div class="live-note-copy">
          <div class="live-note-heading">${eventSymbol(key)}<h2 id="live-note-${id}-title">${escape(term.name)}</h2></div>
          ${term.reading?`<p class="live-note-reading">${escape(term.reading)}</p>`:''}
          <p class="live-note-summary">${escape(term.summary)}</p>
          ${term.detail.split('\n\n').map(p=>`<p>${escape(p)}</p>`).join('')}
          ${term.context?`<div class="term-context"><h3>見かける場面</h3><p>${escape(term.context)}</p></div>`:''}
          ${external(term.source,escape(term.sourceLabel))}
        </div>
      </div>
    </dialog>`;
  })).join('');
}

function wakayamaSpotlight(now) {
  if(!eventIsCurrent(WAKAYAMA_DATE,now))return '';
  return `<button type="button" class="wakayama-jump" data-wakayama-jump aria-controls="live-event-list" hidden>
    <span class="wakayama-bubble">
      <svg aria-hidden="true" width="68" height="62" viewBox="0 0 72 66" fill="none">
        <g stroke="currentColor" stroke-linecap="round" transform="rotate(-27 36 34)">
          <path d="M69 35C69 52 29 58 10 45S12 17 39 18 69 37 47 42 15 33 30 29" stroke-width="1.6"/>
          <path d="M6 29C9 14 51 8 62 24M10 42C18 48 45 50 60 39M22 31C23 22 50 21 50 30" opacity=".65"/>
        </g>
        <path fill="currentColor" d="M37 19Q38 31 49 32Q38 34 37 46Q35 34 25 32Q35 31 37 19ZM14 10Q15 16 20 17Q15 18 14 24Q13 18 8 17Q13 16 14 10ZM60 44Q61 51 67 52Q61 53 60 60Q59 53 53 52Q59 51 60 44Z"/>
        <circle cx="49" cy="7" r="1.6" fill="currentColor"/><circle cx="24" cy="59" r="1.6" fill="currentColor"/>
      </svg>
      <span><small>初の1000人規模へ。</small><strong><span>この奇跡の当事者となり</span><span>渦を体感せよ！</span></strong></span>
    </span>
    <span class="wakayama-jump-name"><time datetime="${WAKAYAMA_DATE}">2027.07.07</time> <bdi translate="no">神言 -kamigoto- in 和歌山</bdi></span>
    <span class="wakayama-jump-action">日程を見る <span aria-hidden="true">↓</span></span>
  </button>`;
}

export function liveEventSection(data, now=Date.now(), termIndex=new Map()) {
  const source=data.sourceUrl || 'https://source-toma.earth/event/';
  return `<section class="container live-events-section" id="live-events" aria-labelledby="live-events-title">
  <div class="section-heading"><div><p class="eyebrow">ON STAGE</p><h2 id="live-events-title">今後のライブ・イベント</h2></div></div>
  <p class="section-lead">總水とおまさんの出演予定を、開催地や公演名から探せます。下線のある公演名を押すと、解説が開きます。</p>
  <details class="live-event-guide">
    <summary>2027–2028年の公演名ガイド</summary>
    <dl>
      <div><dt>${eventSymbol('live')}${showTermLink('toma-live','TOMA LIVE 2027-2028')}</dt>
        <dd>${showTermLink('ishtar','超次元トリッパー☆イシュタール')}のライブです。2026年の「WHITEBURN」に続く新しいタイトルは、これからのお楽しみ。</dd></div>
      <div><dt>${eventSymbol('acoustic')}${showTermLink('keu','KEU')}</dt>
        <dd>これまで「TOMA ACOUSTIC LIVE」と呼ばれてきた、歌声と楽器の響きを楽しむライブです。</dd></div>
      <div><dt>${eventSymbol('emerald')}${showTermLink('emerald','EMERALD TABLET LIVE')}</dt>
        <dd>とおまさんの声や語りに、大井映理子さんのクリスタルボウルの音が重なります。</dd></div>
      <div><dt>${eventSymbol('kamigoto')}${showTermLink('kamigoto','神言 -kamigoto-')}</dt>
        <dd>歌と言葉、舞、クリスタルボウルの音がひとつになるステージです。</dd></div>
      <div><dt>${eventSymbol('kamiori')}${showTermLink('kamiori','KAMIORI')}</dt>
        <dd>日程と開催地が発表されました。どんなイベントになるか、続報をお楽しみに。</dd></div>
      <div><dt>${eventSymbol('marche')}${showTermLink('tenmarche-talk','テンマルシェ＆トークショー')}</dt>
        <dd>出店者の作品やセッションに出会えるテンマルシェと、とおまさんのトークショーを一緒に楽しめる企画です。</dd></div>
    </dl>
  </details>
  <div class="live-filters" data-live-filters hidden>
    <label><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>開催地</span>
      <select data-live-place aria-controls="live-event-list"><option value="">すべて</option></select>
    </label>
    <label><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V6l11-2v11M9 10l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/></svg>公演名</span>
      <select data-live-series aria-controls="live-event-list"><option value="">すべて</option></select>
    </label>
    <div class="live-filter-summary">
      <span class="live-event-count" data-live-event-count role="status" aria-atomic="true"></span>
      <button type="button" data-live-clear hidden>絞り込みを解除</button>
    </div>
  </div>
  ${wakayamaSpotlight(now)}
  <ol class="live-event-list" id="live-event-list" data-live-event-list aria-label="今後のライブ・イベント">${liveEventRows(data,now)}</ol>
  <button type="button" class="live-expand" data-live-expand aria-controls="live-event-list" aria-expanded="false" hidden><span></span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
  <p class="schedule-empty" data-live-no-match hidden>この条件に合う予定はありません。開催地か公演名を変えてみてください。</p>
  <p class="schedule-empty" data-live-events-empty hidden>現在、掲載中のライブ・イベントはありません。新しい予定は公式サイトでご確認ください。</p>
  <noscript><p class="fine">ライブ予定の一覧にはJavaScriptを使用しています。最新の予定は下の公式サイトからご覧いただけます。</p></noscript>
  ${liveTermDialogs(termIndex)}
  <div class="live-event-source"><div><p class="fine" data-live-event-status aria-live="polite">${liveEventStatus(data)}</p><p class="fine">公式サイトの予定は約4時間ごとに更新します。他の主催者による公演は、主催者の案内をもとに推し活部が掲載しています。</p></div>${external(source,'公式イベント一覧を見る')}</div>
  </section>`;
}

export function fanEventFeature(feature, now=Date.now()) {
  if (!feature || !eventIsCurrent(feature.date,now)) return '';
  return `<aside class="container fan-event-feature" id="${escape(feature.id)}" data-event-date="${feature.date}" hidden aria-labelledby="fan-event-title">
  <div class="fan-event-copy"><p class="eyebrow">SPECIAL FEATURE <span>特集・ファン主催</span></p><p class="fan-event-kicker">${escape(feature.relatedLive)}へ行く前に</p><h2 id="fan-event-title">${escape(feature.title)}</h2><p>${escape(feature.description)}</p><p class="fan-event-organizer">主催：${escape(feature.organizer)}</p></div>
  <div class="fan-event-information"><dl>
  <div><dt>日時</dt><dd><time datetime="${feature.date}">${feature.date.replaceAll('-','.')}（${weekday(feature.date)}）</time><br>${escape(feature.time)}<small>${escape(feature.reception)}</small></dd></div>
  <div><dt>会場</dt><dd>${escape(feature.venue)}<small>${escape(feature.venueNote)}</small></dd></div>
  <div><dt>会費</dt><dd>${escape(feature.fee)}<small>${escape(feature.participation)}</small></dd></div>
  ${feature.eligibility?`<div><dt>対象</dt><dd>${escape(feature.eligibility)}</dd></div>`:''}
  </dl>${external(feature.sourceUrl,'詳細・お申し込み案内を見る','button')}<p class="fine">内容・時間は予定です。最新の案内は主催者の記事をご確認ください。</p></div>
  </aside>`;
}
