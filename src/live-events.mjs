import {eventIsCurrent} from '../public/assets/event-dates.js';
import {liveEventRows,liveEventStatus} from '../public/assets/live-event-views.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external = (url,label,cls='text-link') => `<a class="${cls}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span><span class="sr-only">（外部サイト・新しいタブ）</span></a>`;
const weekday = date => new Intl.DateTimeFormat('ja-JP',{weekday:'short',timeZone:'Asia/Tokyo'}).format(new Date(date+'T12:00:00+09:00'));

export function liveEventSection(data, now=Date.now()) {
  const rows=(data.items || []).filter(event=>eventIsCurrent(event.date,now)).sort((a,b)=>a.date.localeCompare(b.date));
  const source=data.sourceUrl || 'https://source-toma.earth/event/';
  return `<section class="container live-events-section" id="live-events" aria-labelledby="live-events-title">
  <div class="section-heading"><div><p class="eyebrow">ON STAGE</p><h2 id="live-events-title">今後のライブ・イベント</h2></div><span class="live-event-count" data-live-event-count hidden>${rows.length}件の予定</span></div>
  <p class="section-lead">總水とおまさんが出演するライブやイベントを、日付順にご紹介します。</p>
  <details class="live-event-guide">
    <summary>2027–2028年の公演名ガイド</summary>
    <dl>
      <div><dt><a class="term-link" href="/words/#ishtar">TOMA LIVE 2027-2028</a></dt>
        <dd>2026年の「WHITEBURN」に続く、超次元トリッパー☆イシュタールのライブです。新しいタイトルは、これからのお楽しみ。</dd></div>
      <div><dt><a class="term-link" href="/words/#acoustic">KEU</a></dt>
        <dd>これまで「TOMA ACOUSTIC LIVE」と呼ばれてきた、歌声と楽器の響きを楽しむライブです。</dd></div>
      <div><dt><a class="term-link" href="/words/#emerald">EMERALD TABLET LIVE</a></dt>
        <dd>とおまさんの声や語りに、大井映理子さんのクリスタルボウルの音が重なります。</dd></div>
      <div><dt><a class="term-link" href="/words/#kamigoto">神言 -kamigoto-</a></dt>
        <dd>歌と言葉、舞、クリスタルボウルの音がひとつになるステージです。</dd></div>
      <div><dt>KAMIORI</dt>
        <dd>日程と開催地が発表されました。どんなイベントになるか、続報をお楽しみに。</dd></div>
      <div><dt><a class="term-link" href="/words/#tenmarche">テンマルシェ＆トークショー</a></dt>
        <dd>出店者の作品やセッションに出会えるテンマルシェと、とおまさんのトークショーを一緒に楽しめる企画です。</dd></div>
    </dl>
  </details>
  <ol class="live-event-list" data-live-event-list aria-label="今後のライブ・イベント">${liveEventRows(data,now)}</ol>
  <p class="schedule-empty" data-live-events-empty hidden>現在、掲載中のライブ・イベントはありません。新しい予定は公式サイトでご確認ください。</p>
  <noscript><p class="fine">ライブ予定の一覧にはJavaScriptを使用しています。最新の予定は下の公式サイトからご覧いただけます。</p></noscript>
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
