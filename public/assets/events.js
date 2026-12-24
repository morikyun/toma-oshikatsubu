import {translate,localizeFragment} from './i18n.js?v=i18n-zh-20261125';
import {eventExpiry,comparePrefectures} from './event-dates.js?v=places-20261225';
import {liveEventRows,liveEventStatus} from './live-event-views.js?v=wakayama-20261225';

let timer,lastRefresh=-Infinity,refreshing=false;
const first=selector=>document.querySelectorAll(selector)[0];
const filters=first('[data-live-filters]');
const place=first('[data-live-place]'),series=first('[data-live-series]');
const clear=first('[data-live-clear]'),expand=first('[data-live-expand]');
const wakayamaJump=first('[data-wakayama-jump]');
const wakayamaBubble=wakayamaJump?.querySelector('.wakayama-bubble');
const limit=6;
let current=[],matches=[],expanded=false;

const wakayamaRow=()=>matches.find(row=>'wakayama' in row.dataset);
function updateWakayama(visible) {
  if(!wakayamaJump)return;
  const row=wakayamaRow();
  // Keep one translated bubble, even when the feed replaces the entire list.
  const parent=visible.has(row)?row:wakayamaJump;
  if(wakayamaBubble.parentElement!==parent)parent.prepend(wakayamaBubble);
  wakayamaJump.hidden=!row||parent===row;
}

// Delegate to the section so the same handler works after an API refresh.
first('#live-events')?.addEventListener('click',event=>{
  if(event.target.matches('dialog.live-note')){
    event.target.close();
    return;
  }
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('[data-live-term]');
  if(!link)return;
  const dialog=document.getElementById('live-note-'+link.dataset.liveTerm);
  if(!dialog?.showModal)return;
  event.preventDefault();
  dialog.showModal();
  dialog.scrollTop=0;
});

function syncOptions(select,values,format,compare) {
  const next=[...new Set(values.filter(Boolean))].sort(compare);
  if(select.options.length===next.length+1&&next.every((value,i)=>select.options[i+1].value===value))return;
  const previous=select.value;
  select.replaceChildren(select.options[0],...next.map(value=>new Option(format(value),value)));
  select.value=next.includes(previous)?previous:'';
}

function displayEvents() {
  const filtered=Boolean(place?.value||series?.value);
  matches=current.filter(row=>(!place?.value||row.dataset.eventPlace===place.value)
    &&(!series?.value||row.dataset.eventSeries===series.value));
  if(matches.length<=limit)expanded=false;
  const compact=Boolean(filters)&&!expanded&&matches.length>limit;
  const preview=compact?matches[limit]:null;
  const visible=new Set(compact?matches.slice(0,limit):matches);
  for(const row of current) {
    row.hidden=!visible.has(row)&&row!==preview;
    // The faded hint is decorative. Do not tab into its clipped links.
    row.inert=row===preview;
  }
  updateWakayama(visible);
  const count=visible.size;
  const label=compact?`全${matches.length}件中${count}件を表示`:`${count}件の予定`;
  document.querySelectorAll('[data-live-event-count]').forEach(element=>{
    element.textContent=translate(label);
    element.hidden=false;
  });
  if(!filters)return;
  filters.hidden=!current.length;
  clear.hidden=!filtered;
  first('[data-live-no-match]').hidden=!filtered||count>0;
  expand.hidden=matches.length<=limit;
  expand.setAttribute('aria-expanded',String(expanded));
  if(!expand.hidden)expand.querySelector('span').textContent=translate(expanded?`直近の${limit}件に戻す`:`残り${matches.length-limit}件を表示`);
}

if(filters) {
  wakayamaJump?.addEventListener('click',()=>{
    const row=wakayamaRow();
    if(!row)return;
    expanded=true;
    displayEvents();
    row.tabIndex=-1;
    row.focus({preventScroll:true});
    row.scrollIntoView({block:'center'});
  });
  filters.addEventListener('change',()=>{expanded=false;displayEvents();});
  clear.addEventListener('click',()=>{
    place.value=series.value='';
    expanded=false;
    displayEvents();
    place.focus();
  });
  expand.addEventListener('click',()=>{
    expanded=!expanded;
    displayEvents();
    if(expanded) {
      // Continue keyboard navigation at the first newly revealed event.
      const next=matches[limit];
      next.tabIndex=-1;
      next.focus({preventScroll:true});
    } else {
      place.focus({preventScroll:true});
      filters.scrollIntoView({block:'start'});
    }
  });
}

function update() {
  clearTimeout(timer);
  const now = Date.now();
  const entries = [...document.querySelectorAll('[data-event-date]'),...document.querySelectorAll('[data-event-until]')];
  const rows = entries.filter(element => element.hasAttribute('data-live-event-row'));
  let upcomingExpiry=Infinity;
  for (const element of entries) {
    const {eventUntil,eventDate}=element.dataset;
    const end=eventUntil?Date.parse(eventUntil):eventExpiry(eventDate);
    element.hidden=!(now<end);
    if(now<end)upcomingExpiry=Math.min(upcomingExpiry,end);
  }
  // Rebuild the choices from every unexpired row, including the folded dates.
  current=rows.filter(row=>!row.hidden);
  if(filters) {
    syncOptions(place,current.map(row=>row.dataset.eventPlace),translate,comparePrefectures);
    syncOptions(series,current.map(row=>row.dataset.eventSeries),name=>name,(a,b)=>a.localeCompare(b,document.documentElement.lang));
  }
  displayEvents();
  document.querySelectorAll('[data-live-events-empty]').forEach(element => { element.hidden = current.length > 0; });
  // Recheck at the next deadline, and at least daily to stay within timer limits.
  if (Number.isFinite(upcomingExpiry)) timer = setTimeout(update,Math.min(upcomingExpiry - now,24 * 60 * 60 * 1000));
}

async function refreshLiveEvents() {
  const area=first('[data-live-event-list]');
  if(!area||refreshing||Date.now()-lastRefresh<4*60*60*1000)return;
  refreshing=true;lastRefresh=Date.now();
  try {
    const response=await fetch('/api/live-events',{signal:AbortSignal.timeout(15000),cache:'no-cache'});
    if(!response.ok)throw Error('UPDATE_UNAVAILABLE');
    const data=await response.json();
    if(!Array.isArray(data.items))throw Error('INVALID_RESPONSE');
    const html=localizeFragment(liveEventRows(data));
    if(area.innerHTML!==html)area.innerHTML=html;
    document.querySelectorAll('[data-live-event-status]').forEach(element=>{element.textContent=translate(liveEventStatus(data));});
    update();
  } catch {
    document.querySelectorAll('[data-live-event-status]').forEach(element=>{element.textContent=translate('更新を確認できないため、表示中の予定を残しています。最新の案内は公式サイトをご確認ください。');});
  } finally {refreshing=false;}
}

update();
refreshLiveEvents();
window.addEventListener('pageshow',()=>{update();refreshLiveEvents();});
document.addEventListener('visibilitychange',() => { if (!document.hidden) {update();refreshLiveEvents();} });
setInterval(()=>{if(!document.hidden)refreshLiveEvents();},4*60*60*1000);
