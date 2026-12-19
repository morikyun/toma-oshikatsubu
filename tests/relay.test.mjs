import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {parse} from 'parse5';
import {relayPage,relayEntrance,RELAY_PATH,RELAY_START,RELAY_GROUP} from '../src/relay.mjs';
import {relayTalks} from '../src/relay-talks.mjs';
import {eventExpiry,eventIsCurrent} from '../public/assets/event-dates.js';

test('fan video pickup shares all talks and the playlist until midnight in Japan; the relay keeps both',()=>{
 const during=Date.parse('2026-12-22T23:59:59.999+09:00'),after=during+1;
 const pickup=relayTalks({pickup:true,now:during});
 const videoIds=html=>[...html.matchAll(/youtube-nocookie\.com\/embed\/([^?]+)/g)].map(match=>match[1]);
 const ids=['sHjHsOp_QOs','sdBXp4BSVK4','SYbjVdHorok','ShJJuqV7ZM8','BF1RkH7axSI','cOYiRnBSyMY','UuOXFnvIJWE'];
 for(const html of [pickup,relayTalks({now:after})]){
  assert.deepEqual(videoIds(html),ids);
  for(const id of ids)assert.ok(html.includes(`href="https://www.youtube.com/watch?v=${id}"`));
  assert.ok(html.includes('href="https://www.youtube.com/playlist?list=PLOvdTKaDamrs"'));
  assert.ok(html.includes(`対談${ids.length}本＋当日の楽しみ方`));
 }
 assert.ok(pickup.includes(`總水とおまさん出演の、${ids.length}つの対談。`));
 assert.match(pickup,/data-event-date="2026-12-22" hidden/);
 assert.match(pickup,/href="\/schedule\/toma-relay\/"/);
 assert.ok(!pickup.includes('href="#how-to"'));
 assert.equal(relayTalks({pickup:true,now:after}),'');
});

test('a cached fan pickup expires without a rebuild, including an open or restored tab, without fetching live events',async()=>{
 const source=(await readFile(new URL('../public/assets/events.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
 const end=Date.parse('2026-12-23T00:00:00+09:00');
 for(const trigger of ['timer','pageshow','visibilitychange','expired-load']){
  let now=trigger==='expired-load'?end:end-1000,scheduled;
  const pickup={dataset:{eventDate:'2026-12-22'},hidden:true,hasAttribute:()=>false};
  const handlers={};
  const document={hidden:false,querySelectorAll:selector=>selector==='[data-event-date]'?[pickup]:[],addEventListener:(event,fn)=>{handlers[event]=fn;}};
  vm.runInNewContext(source,{document,window:{addEventListener:(event,fn)=>{handlers[event]=fn;}},Date:{now:()=>now},eventExpiry,eventIsCurrent,
   setInterval:()=>1,clearTimeout:()=>{},setTimeout:(fn,delay)=>{scheduled={fn,delay};return 1;},
   fetch:()=>{assert.fail('The pickup must not request the live-events API');}
  });
  if(trigger!=='expired-load'){
   assert.equal(pickup.hidden,false);assert.equal(scheduled.delay,1000);
   now=end;
   if(trigger==='timer')scheduled.fn();else handlers[trigger]();
  }
  assert.equal(pickup.hidden,true,trigger);
 }
});

test('relay examples are labeled, copy targets are unique, and the confirmed group is linked',()=>{
 const html=relayPage(Date.parse('2026-12-04T00:00:00+09:00'));
 assert.equal(RELAY_START,'2026-12-04');assert.ok(!html.includes('12/6'));
 assert.match(html,/実際の参加者の投稿ではありません/);assert.match(html,/AI生成/);
 assert.ok(html.includes(RELAY_GROUP));assert.match(html,/ファンによる自主企画/);
 const ids=new Set(),targets=[];let cards=0;
 function visit(node){
  const attrs=Object.fromEntries((node.attrs||[]).map(a=>[a.name,a.value]));
  if(attrs.id){assert.ok(!ids.has(attrs.id),'duplicate ID');ids.add(attrs.id);}
  if(attrs['data-relay-copy'])targets.push(attrs['data-relay-copy']);
  if((attrs.class||'').split(' ').includes('relay-example'))cards++;
  for(const c of node.childNodes||[])visit(c);
 }
 visit(parse(html));assert.equal(cards,6);assert.equal(targets.length,10);
 for(const id of targets)assert.ok(ids.has(id),id);
});
test('schedule feature expires at Japanese midnight after the concert; the page remains as an archive',()=>{
 const during=Date.parse('2026-12-22T23:59:59+09:00'),after=during+1000;
 assert.ok(relayEntrance(during).includes(RELAY_PATH));assert.equal(relayEntrance(after),'');
 assert.match(relayPage(after),/data-relay-closed >このリレーの募集期間は終了/);
 assert.match(relayPage(during),/data-relay-closed hidden/);
});
test('copy buttons copy only on a user click and preserve the post text and shared hashtags',async()=>{
 const source=(await readFile(new URL('../public/assets/relay.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
 const text='バトン受け取った！🙌\n12/22、私はこれが楽しみ\n#TOMA楽しみリレー #WHITEBURN5';
 for(const blocked of [false,true]){
  let handler,copied=null,selected=false;
  const status={textContent:''},target={innerText:text},button={dataset:{relayCopy:'post'},hidden:true,addEventListener:(name,fn)=>{handler=fn;}};
  vm.runInNewContext(source,{translate:x=>x,eventIsCurrent,
   navigator:{clipboard:{writeText:async value=>{if(blocked)throw Error('unavailable');copied=value;}}},
   document:{querySelector:selector=>selector==='[data-relay-copy-status]'?status:null,querySelectorAll:()=>[button],getElementById:()=>target,addEventListener:()=>{},createRange:()=>({selectNodeContents:node=>{assert.equal(node,target);selected=true;}})},
   window:{addEventListener:()=>{},getSelection:()=>({removeAllRanges:()=>{},addRange:()=>{}})}
  });
  assert.equal(button.hidden,false);assert.equal(copied,null);
  await handler();
  if(blocked){assert.equal(selected,true);assert.match(status.textContent,/手動でコピー/);}
  else{assert.equal(copied,text);assert.match(button.textContent,/コピーしました/);}
 }
});
