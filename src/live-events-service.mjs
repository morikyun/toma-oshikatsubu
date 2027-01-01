import {decodeXml} from './youtube-service.mjs';
import {eventExpiry,eventIsCurrent,LIVE_PREFECTURES} from '../public/assets/event-dates.js';

export const LIVE_EVENT_URL = 'https://source-toma.earth/event/';
export const LIVE_EVENT_TTL = 4 * 60 * 60 * 1000;
const LIVE_PREFECTURE_EN = 'HOKKAIDO AOMORI IWATE MIYAGI AKITA YAMAGATA FUKUSHIMA IBARAKI TOCHIGI GUNMA SAITAMA CHIBA TOKYO KANAGAWA NIIGATA TOYAMA ISHIKAWA FUKUI YAMANASHI NAGANO GIFU SHIZUOKA AICHI MIE SHIGA KYOTO OSAKA HYOGO NARA WAKAYAMA TOTTORI SHIMANE OKAYAMA HIROSHIMA YAMAGUCHI TOKUSHIMA KAGAWA EHIME KOCHI FUKUOKA SAGA NAGASAKI KUMAMOTO OITA MIYAZAKI KAGOSHIMA OKINAWA'.split(' ');
const LIVE_CITIES = {...Object.fromEntries(LIVE_PREFECTURE_EN.map((name,i)=>[name,LIVE_PREFECTURES[i]])),YOKOHAMA:'神奈川',NAGOYA:'愛知',KOBE:'兵庫',SAPPORO:'北海道',SENDAI:'宮城',横浜:'神奈川',名古屋:'愛知',神戸:'兵庫',札幌:'北海道',仙台:'宮城'};
const liveClean = text => decodeXml(text).replace(/&nbsp;|&#160;/g,' ').normalize('NFKC').replace(/[ \t\r]+/g,' ').trim();

// Read the published markup as data; no scripts, images or linked pages execute.
function liveTree(html) {
  const root={tag:'root',attrs:{},children:[]}, stack=[root];
  const clean=html.replace(/<!--[^]*?-->|<(script|style)\b[^>]*>[^]*?<\/\1\s*>/gi,'');
  const tokens=clean.match(/<[^>]*>|[^<]+/g)||[];
  for (const token of tokens) {
    if (!token.startsWith('<')) { stack.at(-1).children.push(token);continue; }
    const close=token.match(/^<\/([\w-]+)/);
    if (close) { const index=stack.map(node=>node.tag).lastIndexOf(close[1].toLowerCase());if(index>0)stack.length=index;continue; }
    const open=token.match(/^<([\w-]+)/);if(!open)continue;
    const node={tag:open[1].toLowerCase(),attrs:{},children:[]};
    for (const attr of token.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) node.attrs[attr[1].toLowerCase()]=decodeXml(attr[2]??attr[3]??attr[4]);
    stack.at(-1).children.push(node);
    if (!/^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(node.tag) && !/\/>$/.test(token)) stack.push(node);
  }
  return root;
}
function liveFind(node,predicate) {
  if(typeof node==='string')return [];
  return [...(predicate(node)?[node]:[]),...node.children.flatMap(child=>liveFind(child,predicate))];
}
const liveClass=(node,name)=>(node.attrs.class||'').split(/\s+/).includes(name);
function liveText(node) {
  if(typeof node==='string')return node;
  const body=node.children.map(liveText).join('');
  return /^(?:br|hr)$/.test(node.tag)?'\n':/^(?:p|div|li|h[1-6]|u)$/.test(node.tag)?'\n'+body+'\n':body;
}
const liveLines=node=>liveText(node).split('\n').map(liveClean).filter(Boolean);
function liveDates(text) {
  return [...liveClean(text).matchAll(/(20\d{2})[.\/年-](\d{1,2})[.\/月-](\d{1,2})(?:日)?/g)].map(match=>{
    const date=match[1]+'-'+match[2].padStart(2,'0')+'-'+match[3].padStart(2,'0');
    if(!Number.isFinite(eventExpiry(date)))throw Error('INVALID_EVENT_DATE');
    return date;
  });
}
const liveTitle=title=>liveClean(title).replace(/^[◆◇■\s]+|[◆◇■\s]+$/g,'').replace(/\s+/g,' ').replace('テンマルシェ&トークショー','テンマルシェ＆トークショー');
function liveSeries(title) {
  if(/white\s*burn/i.test(title))return 'whiteburn';
  if(/acoustic|\bKEU\b/i.test(title))return 'acoustic';
  if(/神言|kamigoto/i.test(title))return 'kamigoto';
  if(/emerald\s*tablet/i.test(title))return 'emerald-tablet';
  return liveTitle(title).toLowerCase().replace(/[\s「」『』"'◆◇・-]/g,'');
}
const liveKey=event=>event.date+':'+liveSeries(event.title);
function livePlace(text) {
  const value=liveClean(text).replace(/^[■◆・\s]+/,'');
  for (const prefix of [...Object.keys(LIVE_CITIES),...LIVE_PREFECTURES].sort((a,b)=>b.length-a.length)) {
    if(value.toUpperCase().startsWith(prefix))return {prefecture:LIVE_CITIES[prefix]||prefix,venue:value.slice(prefix.length).replace(/^(?:都|府|県)?[\s／/・:：-]*/,'').trim()};
  }
  return {prefecture:'',venue:value};
}
function liveField(lines,names) {
  const pattern=new RegExp('^(?:【|〖|\\[)?(?:'+names+')(?:】|〗|\\])?\\s*[:：]?\\s*');
  const index=lines.findIndex(line=>pattern.test(line));
  if(index<0)return '';
  return lines[index].replace(pattern,'') || lines[index+1] || '';
}
const liveStopped=text=>/(?:開催|公演)?中止|開催延期|公演延期|^延期|^終了/.test(text);

// In the annual listings, dates, cities and headings can all be bold. Read the
// location together with its date so the next city never becomes a series name.
function liveOverview(lines) {
  const items=[];
  let series='';
  for(let i=0;i<lines.length;i++) {
    const line=lines[i];
    if(/^[・◆◇]+$/.test(line)){
      if(/[◆◇]/.test(line))series='';
      continue;
    }
    if(/^※/.test(line))continue;
    if(!/^20\d{2}[.\/年-]/.test(line)) {
      if(/\p{Letter}/u.test(line)&&!/終了|中止|延期|時点/.test(line))series=liveTitle(line);
      continue;
    }
    const dates=liveDates(line);
    if(dates.length!==1||!series)throw Error('EVENT_LAYOUT_CHANGED');
    const location=lines[++i]||'';
    const place=livePlace(location);
    if(!place.prefecture)throw Error('EVENT_PLACE_UNCLEAR');
    const next=lines[i+1]||'';
    let venue=place.venue;
    if(!venue&&next&&!/^(?:[・◆◇]+$|※|20\d{2}[.\/年-])/.test(next))venue=lines[++i];
    if(!venue)venue=/^(YOKOHAMA|横浜)$/i.test(location)?'横浜（会場は後日発表）':'後日発表';
    if(liveDates(venue).length)throw Error('EVENT_PLACE_UNCLEAR');
    items.push({date:dates[0],title:series,prefecture:place.prefecture,venue,stopped:/終了|中止|延期/.test(line)});
  }
  return items;
}

export function parseOfficialLiveEvents(html,now=Date.now(),guestEvents=[],announcedEvents=[]) {
  if(typeof html!=='string'||html.length>2_000_000)throw Error('INVALID_EVENT_PAGE');
  const tree=liveTree(html),list=liveFind(tree,node=>liveClass(node,'event-list')||liveClass(node,'post-list'))[0];
  if(!list)throw Error('EVENT_LAYOUT_CHANGED');
  const layout=liveClass(list,'event-list')
    ? {entry:'event-entry',heading:'h2',body:'cms-content',date:'event-entry-date'}
    : {entry:'detail',heading:'h3',body:'content',date:'time'};
  const posts=liveFind(list,node=>liveClass(node,layout.entry));
  if(!posts.length&&!/(?:予定|イベント|公演).*(?:ありません|未定|準備中)|coming soon/i.test(liveText(list)))throw Error('EVENT_LAYOUT_CHANGED');
  const overview=[],details=[];
  for(const post of posts) {
    const titleNode=liveFind(post,node=>node.tag===layout.heading)[0];
    const content=liveFind(post,node=>liveClass(node,layout.body))[0];
    const timeNode=liveFind(post,node=>liveClass(node,layout.date))[0];
    if(!titleNode||!content||!timeNode)throw Error('EVENT_LAYOUT_CHANGED');
    const title=liveTitle(liveText(titleNode)),lines=liveLines(content),header=liveClean(liveText(timeNode));
    if(/TOMA\s+EVENT\s+20\d{2}/i.test(title)) {
      const items=liveOverview(lines);
      if(!items.length)throw Error('EVENT_LAYOUT_CHANGED');
      overview.push(...items);
    } else {
      const headerDates=liveDates(header);
      const explicit=liveDates(liveField(lines,'開催日時|日程|開催日|日時'));
      const dates=explicit.length?explicit:headerDates;
      if(dates.length!==1 || (!explicit.length&&new Set(liveDates(liveText(content))).size>1))throw Error('EVENT_DATE_UNCLEAR');
      const headerPlace=livePlace(header.replace(/^20\d{2}[.\/年-]\d{1,2}[.\/月-]\d{1,2}日?\s*(?:\([^)]*\))?\s*/,'').replace(/^[■\s]*(?:\d{1,2}\/\d{1,2}\s*)?/,''));
      const venueField=liveField(lines,'開催場所|開催地|会場');
      const place=livePlace(venueField || headerPlace.venue);
      const addressPrefecture=LIVE_PREFECTURES.find(pref=>lines.some(line=>line.startsWith(pref+(pref==='北海道'?'':pref==='東京'?'都':pref==='大阪'||pref==='京都'?'府':'県'))));
      const prefecture=addressPrefecture||place.prefecture||headerPlace.prefecture;
      const venue=place.venue;
      const stopped=liveStopped(title)||lines.some(line=>/^(?:【|〖)?(?:公演|開催)?(?:中止|延期)(?:】|〗|[のお:：]|$)/.test(line));
      details.push({date:dates[0],title,prefecture,venue,stopped,headerDate:headerDates[0]});
    }
  }
  const merged=new Map(overview.map(event=>[liveKey(event),event]));
  for(const detail of details) {
    // A date in the labeled body supersedes a stale date in the card header.
    if(detail.headerDate&&detail.headerDate!==detail.date)merged.delete(liveKey({...detail,date:detail.headerDate}));
    const previous=merged.get(liveKey(detail));
    const title=previous&&!/\d/.test(detail.title)?previous.title:detail.title;
    merged.set(liveKey(detail),{...detail,title,stopped:detail.stopped||previous?.stopped,prefecture:detail.prefecture||previous?.prefecture||'開催地未発表',venue:detail.venue||previous?.venue||'後日発表'});
  }
  // Separately hosted appearances are maintained in the snapshot. A matching
  // cancellation on the official site still takes priority over a guest entry.
  for(const event of guestEvents) {
    const key=liveKey(event);
    if(!merged.get(key)?.stopped)merged.set(key,event);
  }
  // Dates announced before any details stay only until the official site lists
  // something on that day, including a cancellation.
  const listed=new Set([...merged.values()].map(event=>event.date));
  const announced=announcedEvents.filter(event=>!listed.has(event.date)&&eventIsCurrent(event.date,now));
  return [...merged.values()]
    .filter(event=>!event.stopped&&eventIsCurrent(event.date,now))
    .map(({date,title,prefecture,venue,organizer})=>({
      id:'live-'+date+'-'+encodeURIComponent(liveSeries(title)),date,title,prefecture,venue,...(organizer?{organizer}:{})
    }))
    .concat(announced)
    .sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'ja'));
}

export function createLiveEventsHandler(snapshot,dependencies={}) {
  const fetcher=dependencies.fetcher||fetch, now=dependencies.now||Date.now;
  const guestEvents=snapshot.items.filter(item=>item.organizer);
  const announcedEvents=snapshot.items.filter(item=>item.announcement);
  const key='official-live-events:v2:'+snapshot.checkedAt;let memory=null,inflight=null;
  async function refresh(env) {
    let cached=memory;
    if(!cached||cached.retryAt<=now()) {try {cached=await env.YOUTUBE_CACHE?.get(key,'json')||cached;}catch{}}
    if(cached?.retryAt>now()) {memory=cached;return cached.data;}
    const previous=cached?.data||snapshot;
    let data;
    try {
      const response=await fetcher(LIVE_EVENT_URL,{signal:AbortSignal.timeout(12000),redirect:'error',headers:{Accept:'text/html'}});
      if(!response.ok)throw Error('EVENT_SOURCE_UNAVAILABLE');
      const items=parseOfficialLiveEvents(await response.text(),now(),guestEvents,announcedEvents);
      data={items,sourceUrl:LIVE_EVENT_URL,checkedAt:new Date(now()).toISOString(),mode:'official',stale:false};
    } catch {
      data={items:previous.items||[],sourceUrl:LIVE_EVENT_URL,checkedAt:previous.checkedAt||null,mode:'unavailable',stale:true};
    }
    memory={data,retryAt:now()+LIVE_EVENT_TTL};
    try {await env.YOUTUBE_CACHE?.put(key,JSON.stringify(memory),{expirationTtl:86400*7});}catch{}
    return data;
  }
  return {async fetch(request,env={}) {
    if(request.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET'}});
    if(!inflight)inflight=refresh(env).finally(()=>{inflight=null;});
    const data=await inflight;
    return Response.json({...data,items:data.items.filter(item=>eventIsCurrent(item.date,now()))},{headers:{'Cache-Control':'public, max-age=60','X-Content-Type-Options':'nosniff'}});
  }};
}
