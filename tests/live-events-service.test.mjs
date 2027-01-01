import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {parseOfficialLiveEvents,createLiveEventsHandler,LIVE_EVENT_TTL,LIVE_EVENT_URL} from '../src/live-events-service.mjs';

const now=Date.parse('2026-11-18T10:00:00Z');
const post=(title,time,body)=>`<div class="detail"><div class="title-group"><h3>${title}</h3><p class="time">${time}</p></div><div class="content">${body}</div></div>`;
const page=content=>`<div class="post-list">${content}</div>`;
const overview=body=>post('◆ TOMA EVENT 2026 ◆','2026.01.01',body);
const row=(date,place='TOKYO',venue='会場A')=>`<p><strong>${date}</strong></p><p><u>${place}</u></p><p>${venue}</p>`;
const annual=overview('<p><strong>TOMA LIVE 2026「WHITEBURN」</strong></p>'+row('2026.12.22'));
const detail=(date='2026年12月22日',venue='会場B',extra='')=>post('TOMA LIVE 2026 WHITEBURN 5','2026.12.22 東京 会場A',`<p>【開催日時】<br>${date}</p><p>【会場】<br>${venue}<br>東京都千代田区</p>${extra}`);
const request=()=>new Request('https://site.test/api/live-events');
const seed={items:parseOfficialLiveEvents(page(annual),now),checkedAt:'2026-11-17T00:00:00Z',mode:'snapshot',stale:true};
const kv=()=>{const values=new Map();return {get:async key=>values.get(key)||null,put:async(key,value)=>values.set(key,JSON.parse(value))};};

test('current official HTML yields six chronological concerts and prefers the labeled date over the stale 2025 header',async()=>{
  const html=await fs.readFile(new URL('./fixtures/official-events-20261118.html',import.meta.url),'utf8');
  const items=parseOfficialLiveEvents(html,now);
  assert.deepEqual(items.map(item=>item.date),['2026-11-21','2026-12-12','2026-12-22','2027-01-11','2027-02-02','2027-02-12']);
  assert.equal(items[0].venue,'銀座タクト');assert.equal(items[2].venue,'神田明神ホール');
  assert.equal(items[3].prefecture,'沖縄');assert.equal(items[4].prefecture,'大阪');
  assert.equal(items[5].venue,'後日発表');
});

const entry=(title,date,body)=>`<article class="event-entry"><div class="event-entry-body"><h2>${title}</h2>
  <p class="event-entry-date"><time>${date}</time></p><div class="cms-content">${body}</div></div></article>`;
const newPage=(body,details='')=>`<div class="event-list">${entry('◆ TOMA EVENT 2027 ◆','2027.09.09 (木) 関東',body)}${details}</div>`;
const annual2027=`<p><strong>TOMA LIVE 2027-2028</strong></p>
  <p><strong>2027.09.09 Thu.</strong></p><p><strong>YOKOHAMA</strong></p>
  <p><strong>・・・・・・</strong></p><p><strong>2028.02.29 Tue.</strong></p><p><strong>YOKOHAMA</strong></p>
  <p>◆・◆</p><p><strong>KEU</strong><strong>(TOMA ACOUSTIC LIVE 2027-2028)<br>・・・・・・</strong></p>
  <p><strong>2027.04.22 Thu.</strong></p><p><strong>TOKYO</strong></p>
  <p><strong>・・・・・・<br>2028.03.11 Sat.</strong></p><p><strong>OSAKA</strong></p>
  <p>◆・◆</p><h3>KAMIORI</h3><p><strong>2027.04.09 Fri.</strong></p><p><strong>TOKYO</strong></p>
  <p>・・・・・・<br>◆・◆</p><p><strong>テンマルシェ＆トークショー</strong></p>
  <p>2027.04.10 Sat.</p><p>TOKYO</p><p>※2026年12月22日時点の情報です。</p>`;

test('new event entries keep split titles, city-only dates and leap day separate from the next show',()=>{
  const html=newPage(annual2027,
    entry('カミムスヒ「八千代むすび」','2027.01.11 (月) 沖縄／くくる糸満','<p>【開催日時】<br>2027年1月11日(月･祝)</p><p>【会場】くくる糸満／大ホール</p>'));
  const items=parseOfficialLiveEvents(html,now);
  assert.deepEqual(items.map(({date,title,prefecture,venue})=>[date,title,prefecture,venue]),[
    ['2027-01-11','カミムスヒ「八千代むすび」','沖縄','くくる糸満/大ホール'],
    ['2027-04-09','KAMIORI','東京','後日発表'],
    ['2027-04-10','テンマルシェ＆トークショー','東京','後日発表'],
    ['2027-04-22','KEU(TOMA ACOUSTIC LIVE 2027-2028)','東京','後日発表'],
    ['2027-09-09','TOMA LIVE 2027-2028','神奈川','横浜（会場は後日発表）'],
    ['2028-02-29','TOMA LIVE 2027-2028','神奈川','横浜（会場は後日発表）'],
    ['2028-03-11','KEU(TOMA ACOUSTIC LIVE 2027-2028)','大阪','後日発表']
  ]);
  assert.throws(()=>parseOfficialLiveEvents(html.replace('YOKOHAMA','????'),now),/EVENT_PLACE_UNCLEAR/);
});

test('a guest appearance survives refresh, outages and an empty official list, but never duplicates or outlives its date',async()=>{
  const snapshot=JSON.parse(await fs.readFile(new URL('../content/live-events.json',import.meta.url),'utf8'));
  snapshot.items=snapshot.items.filter(event=>!event.announcement);
  const guest=snapshot.items.find(event=>event.date==='2027-07-07');
  assert.equal(guest.venue,'和歌山城ホール');
  let time=Date.parse('2026-12-24T10:00:00Z'),html=newPage(annual2027);
  const handler=createLiveEventsHandler(snapshot,{now:()=>time,fetcher:async()=>new Response(html)});
  const load=async()=>{time+=LIVE_EVENT_TTL;return (await handler.fetch(request())).json();};
  const first=await load();
  assert.equal(first.mode,'official');
  assert.deepEqual(first.items.filter(item=>item.organizer),[guest]);
  html='<html>Maintenance</html>';
  assert.deepEqual((await load()).items,first.items);
  html=newPage('<h3>神言 -kamigoto-</h3><p>2027.07.07</p><p>WAKAYAMA</p>');
  assert.deepEqual((await load()).items,[guest]);
  html=html.replace('2027.07.07','2027.07.07 公演中止');
  assert.deepEqual((await load()).items,[]);
  html='<div class="event-list">今後のイベント予定はありません</div>';
  assert.deepEqual((await load()).items,[guest]);
  time=Date.parse('2027-07-08T00:00:00+09:00')-LIVE_EVENT_TTL;
  assert.deepEqual((await load()).items,[]);
});

test('dates announced without details survive refresh and outages until the official site lists that day',async()=>{
  const snapshot=JSON.parse(await fs.readFile(new URL('../content/live-events.json',import.meta.url),'utf8'));
  const announced=snapshot.items.filter(event=>event.announcement);
  assert.deepEqual(announced.map(event=>event.date),['2027-08-08','2027-11-11']);
  let time=Date.parse('2027-01-01T10:00:00+09:00'),html=newPage(annual2027);
  const handler=createLiveEventsHandler(snapshot,{now:()=>time,fetcher:async()=>new Response(html)});
  const load=async()=>{time+=LIVE_EVENT_TTL;return (await (await handler.fetch(request())).json()).items;};
  const first=await load();
  assert.deepEqual(first.filter(event=>event.announcement),announced);
  assert.deepEqual(first.map(event=>event.date),first.map(event=>event.date).sort());
  html='<html>Maintenance</html>';
  assert.deepEqual(await load(),first);
  html=newPage('<h3>KAMIORI</h3><p>2027.08.08</p><p>TOKYO</p><p>2027.11.11 公演中止</p><p>TOKYO</p>');
  const listed=await load();
  assert.deepEqual(listed.filter(event=>event.date==='2027-08-08').map(event=>event.title),['KAMIORI']);
  assert.ok(!listed.some(event=>event.date==='2027-11-11'));
});

test('new dates, corrected venues and rescheduled dates replace prior source data without duplicate cards',()=>{
  const initial=parseOfficialLiveEvents(page(annual+detail()),now);
  assert.equal(initial.length,1);assert.equal(initial[0].venue,'会場B');
  const added=overview('<p><strong>新しいライブ</strong></p>'+row('2027.03.03','SAITAMA','埼玉のホール'));
  const updated=parseOfficialLiveEvents(page(annual+detail('2026年12月23日','変更後の会場')+added),now);
  assert.deepEqual(updated.map(item=>item.date),['2026-12-23','2027-03-03']);
  assert.equal(updated[0].venue,'変更後の会場');assert.equal(updated[1].title,'新しいライブ');assert.equal(updated[1].prefecture,'埼玉');
  const removed=parseOfficialLiveEvents(page(added),now);
  assert.deepEqual(removed.map(item=>item.date),['2027-03-03']);
});

test('explicit cancellations in either overview or detail remove a concert; ticket sales being closed does not',()=>{
  assert.deepEqual(parseOfficialLiveEvents(page(annual.replace('2026.12.22','2026.12.22 中止')+detail()),now),[]);
  assert.deepEqual(parseOfficialLiveEvents(page(annual+detail(undefined,undefined,'<p>【公演中止】</p>')),now),[]);
  assert.equal(parseOfficialLiveEvents(page(annual+detail(undefined,undefined,'<p>チケット販売終了</p>')),now).length,1);
  assert.deepEqual(parseOfficialLiveEvents(page(annual),Date.parse('2026-12-22T15:00:00Z')),[]);
});

test('unrecognized layouts and ambiguous or invalid dates fail safely, while an explicitly empty schedule is accepted',()=>{
  for(const html of ['<h1>Maintenance</h1>',page(''),page(annual.replace('2026.12.22','2026.13.22')),page(annual.replace('TOKYO','unknown')),page(post('LIVE','日程未定','<p>【会場】会場A</p>'))]) {
    assert.throws(()=>parseOfficialLiveEvents(html,now));
  }
  assert.deepEqual(parseOfficialLiveEvents(page('<p>今後のイベント予定はありません</p>'),now),[]);
});

test('shared KV and concurrent requests reuse one fetch for four hours, then reflect additions and removals without redeploying',async()=>{
  let time=now,calls=0,html=page(annual);
  const env={YOUTUBE_CACHE:kv()};
  const deps={now:()=>time,fetcher:async(url,options)=>{calls++;assert.equal(url,LIVE_EVENT_URL);assert.equal(options.redirect,'error');return new Response(html);}};
  const handler=createLiveEventsHandler(seed,deps);
  const initial=await Promise.all(Array.from({length:5},()=>handler.fetch(request(),env).then(r=>r.json())));
  assert.equal(calls,1);assert.equal(initial[0].mode,'official');assert.equal(initial[0].stale,false);
  const cold=createLiveEventsHandler(seed,deps);
  await cold.fetch(new Request('https://site.test/api/live-events?refresh=1'),env);assert.equal(calls,1);
  time+=LIVE_EVENT_TTL-1;await handler.fetch(request(),env);assert.equal(calls,1);
  html=page(overview('<p><strong>追加ライブ</strong></p>'+row('2027.01.20')));time++;
  const changed=await (await handler.fetch(request(),env)).json();
  assert.equal(calls,2);assert.deepEqual(changed.items.map(item=>item.date),['2027-01-20']);
  assert.equal(changed.checkedAt,new Date(time).toISOString());
});

test('failed refresh preserves the last successful data and timestamp, retries at four hours, and verified empty data clears old events',async()=>{
  let time=now,calls=0,html=page(annual);
  const handler=createLiveEventsHandler(seed,{now:()=>time,fetcher:async()=>{calls++;return new Response(html);}});
  const env={YOUTUBE_CACHE:kv()};
  const initial=await (await handler.fetch(request(),env)).json();
  time+=LIVE_EVENT_TTL;html='<h1>Site maintenance</h1>';
  const failed=await (await handler.fetch(request(),env)).json();
  assert.deepEqual(failed.items,initial.items);assert.equal(failed.checkedAt,initial.checkedAt);
  assert.equal(failed.stale,true);assert.equal(failed.mode,'unavailable');
  await handler.fetch(request(),env);assert.equal(calls,2);
  time+=LIVE_EVENT_TTL;html=page('<p>今後のライブ予定はありません</p>');
  const cleared=await (await handler.fetch(request(),env)).json();
  assert.deepEqual(cleared.items,[]);assert.equal(cleared.stale,false);assert.equal(calls,3);
});

test('cached events expire at Japanese midnight even before cache expiry, and failures can fall back without API credentials',async()=>{
  let time=Date.parse('2026-12-22T14:59:59Z'),calls=0;
  const handler=createLiveEventsHandler(seed,{now:()=>time,fetcher:async()=>{calls++;return new Response(page(annual));}});
  assert.equal((await (await handler.fetch(request())).json()).items.length,1);
  time+=1000;assert.deepEqual((await (await handler.fetch(request())).json()).items,[]);assert.equal(calls,1);
  const offline=createLiveEventsHandler(seed,{now:()=>now,fetcher:async()=>{throw Error('private internal details');}});
  const fallback=await (await offline.fetch(request())).json();
  assert.equal(fallback.checkedAt,seed.checkedAt);assert.deepEqual(fallback.items,seed.items);assert.equal(fallback.stale,true);
  assert.ok(!JSON.stringify(fallback).includes('private internal'));
  assert.equal((await handler.fetch(new Request('https://site.test/api/live-events',{method:'POST'}))).status,405);
});
