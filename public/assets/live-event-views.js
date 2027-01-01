import {eventIsCurrent} from './event-dates.js?v=places-20261225';

const liveEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Group tours only in the picker. Preserve the full title and year in each row.
const series=[
  ['acoustic','KEU / TOMA ACOUSTIC LIVE',/\bKEU\b|TOMA\s*ACOUSTIC\s*LIVE/i],
  ['live','TOMA LIVE',/TOMA\s*LIVE\b|WHITE\s*BURN/i],
  ['kamimusubi','カミムスヒ',/カミムスヒ|八千代むすび/],
  ['kamigoto','神言 -kamigoto-',/神言|kamigoto/i],
  ['emerald','EMERALD TABLET LIVE',/EMERALD\s*TABLET|エメラルド[・\s]*タブレット/i],
  ['kamiori','KAMIORI',/\bKAMIORI\b/i],
  ['marche','テンマルシェ＆トークショー',/テンマルシェ\s*&\s*トークショー/]
];
export function eventSeries(title) {
  const name=title.normalize('NFKC');
  const [key,label]=series.find(([,,pattern])=>pattern.test(name))||['other',title];
  return {key,label};
}

const motifs={
  live:'M13 2 4 14h7l-1 8 10-13h-8z',
  acoustic:'M14 9 19 4l1-2 2 2-2 1-5 5m-2 2 7-7M8.5 10a4 4 0 1 1 5.5 5.5c-1 1-1 3-2.7 4.5a5.2 5.2 0 0 1-7.4-7.4C5 11 7.5 11 8.5 10ZM9 14a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M5.8 15.4l2.8 2.8',
  kamimusubi:'M12 12C8 5 2 6 2 11.5S9 18 12 12s10-6 10 0-7 6-10 0ZM12 12c-8-7-2-10 0-10s8 3 0 10Zm0 1c0 5-3 7-5 8m5-8c0 5 3 7 5 8',
  kamigoto:'M3 9Q12 1 21 9L12 20ZM7 6.5 12 20 17 6.5M12 5v15M9 16q3-2 6 0',
  emerald:'M3 9 7 4h10l4 5-9 12zM3 9h18M12 21 8.5 9 12 4l3.5 5L12 21',
  kamiori:'M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10ZM18 3v4m-2-2h4M5 17v4m-2-2h4',
  marche:'M3 9 5 4h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9 9l1-5m5 5-1-5M5 12v8h14v-8M10 20v-5h4v5',
  other:'M9 17V6l11-2v11M9 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0m11-2a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0'
};
export function eventSymbol(key) {
  return `<span class="show-mark show-mark-${key}" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${motifs[key]}"/></svg></span>`;
}

// One filter can cover several names. Open the entry that matches the actual billing.
export const showTerms={
  live:['toma-live','whiteburn','ishtar'],acoustic:['acoustic','keu'],
  kamimusubi:['kamimusuhi'],kamigoto:['kamigoto'],emerald:['emerald'],
  kamiori:['kamiori'],marche:['tenmarche-talk']
};
export function showTermLink(id,label,cls='term-link') {
  return `<a class="${cls}" href="/words/#${id}" data-live-term="${id}" aria-haspopup="dialog">${label}</a>`;
}
function liveEventTitle(event,key,now) {
  if(event.announcement)return liveEscape(event.title);
  const title=`<bdi translate="no">${liveEscape(event.title)}</bdi>`;
  const name=event.title.normalize('NFKC');
  // The relay opens on January 12; until then this row links to the glossary.
  if(event.date==='2027-02-02'&&now>=Date.parse('2027-01-12T00:00:00+09:00')&&/WHITE\s*BURN/i.test(name))
    return `<a class="live-event-relay" href="/schedule/toma-relay/">${title} <span aria-hidden="true">→</span></a>`;
  const id=key==='live'&&/WHITE\s*BURN/i.test(name)?'whiteburn'
    :key==='acoustic'&&/\bKEU\b/i.test(name)?'keu':showTerms[key]?.[0];
  return id?showTermLink(id,title,'live-title-link'):title;
}

function venuePage(event) {
  // Match the day and title, not the ID supplied by the refreshed feed.
  const name=event.title.normalize('NFKC').replace(/\s+/g,'');
  if(event.date==='2027-01-11'&&name.includes('八千代むすび'))
    return '2027-okinawa';
  if(event.date==='2027-07-07'&&name.includes('マワリテメクル星奉'))
    return '2027-wakayama';
}
function venueDetails(page) {
  if(!page)return '';
  return `<a class="text-link live-venue-link" href="https://toka-baton.pages.dev/venues/${page}/" target="_blank" rel="noopener noreferrer">公演の詳細 <span aria-hidden="true">↗</span><span class="sr-only">（外部サイト・新しいタブ）</span></a>`;
}

const wakayamaBubble=`<span class="wakayama-bubble">
      <svg aria-hidden="true" width="68" height="62" viewBox="0 0 72 66" fill="none">
        <g stroke="currentColor" stroke-linecap="round" transform="rotate(-27 36 34)">
          <path d="M69 35C69 52 29 58 10 45S12 17 39 18 69 37 47 42 15 33 30 29" stroke-width="1.6"/>
          <path d="M6 29C9 14 51 8 62 24M10 42C18 48 45 50 60 39M22 31C23 22 50 21 50 30" opacity=".65"/>
        </g>
        <path fill="currentColor" d="M37 19Q38 31 49 32Q38 34 37 46Q35 34 25 32Q35 31 37 19ZM14 10Q15 16 20 17Q15 18 14 24Q13 18 8 17Q13 16 14 10ZM60 44Q61 51 67 52Q61 53 60 60Q59 53 53 52Q59 51 60 44Z"/>
        <circle cx="49" cy="7" r="1.6" fill="currentColor"/><circle cx="24" cy="59" r="1.6" fill="currentColor"/>
      </svg>
      <span><small>初の1000人規模へ。</small><strong><span>この奇跡の当事者となり</span><span>渦を体感せよ！</span></strong></span>
    </span>`;

export function liveEventRows(data={},now=Date.now()) {
  const seen=new Set();
  return (data.items||[]).filter(event=>eventIsCurrent(event.date,now)&&typeof event.title==='string'&&typeof event.venue==='string')
    .sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'ja'))
    .filter(event=>{const key=event.id||event.date+event.title;if(seen.has(key))return false;seen.add(key);return true;})
    .map(event=>{
      const venue=liveEscape(event.venue);
      const page=venuePage(event);
      const pending=event.venue==='後日発表'||event.venue==='横浜（会場は後日発表）';
      const source=event.announcement
        ? `<p class="live-event-organizer"><span>発表</span> <bdi>${liveEscape(event.announcement)}</bdi></p>`
        : event.organizer
        ? `<p class="live-event-organizer"><span>主催</span> <bdi translate="no">${liveEscape(event.organizer)}</bdi></p>`
        : `<a class="text-link live-event-link" href="https://source-toma.earth/event/" target="_blank" rel="noopener noreferrer">公式の案内 <span aria-hidden="true">↗</span><span class="sr-only">（外部サイト・新しいタブ）</span></a>`;
      const {key,label}=eventSeries(event.title);
      return `<li class="live-event-row" data-live-event-row data-event-id="${liveEscape(event.id)}" data-event-place="${liveEscape(event.prefecture)}" data-event-series="${event.announcement?'':liveEscape(label)}" data-event-date="${event.date}" hidden>
    ${page==='2027-wakayama'?wakayamaBubble:''}
    <time class="live-event-date" datetime="${event.date}"><span>${event.date.slice(0,4)}</span><strong>${event.date.slice(5).replace('-','.')}</strong><small>${new Intl.DateTimeFormat('ja-JP',{weekday:'short',timeZone:'Asia/Tokyo'}).format(new Date(event.date+'T12:00:00+09:00'))}曜日</small></time>
    <div class="live-event-detail">${eventSymbol(key)}<h3>${liveEventTitle(event,key,now)}</h3><p><span class="live-event-prefecture">${liveEscape(event.prefecture)}</span><span${pending?'':' translate="no"'}>${venue}</span>${venueDetails(page)}</p></div>
    ${source}
  </li>`;}).join('');
}
export function liveEventStatus(data={}) {
  const state=data.mode==='official'&&!data.stale?'公式サイトから自動取得':data.mode==='snapshot'?'確認済みの予定を表示しています':'更新を確認できないため、前回確認した予定を表示しています';
  const date=Date.parse(data.checkedAt);
  const checked=Number.isFinite(date)?new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tokyo'}).format(new Date(date)):'未確認';
  return `${state} ／ 確認：${checked}（日本時間）`;
}
