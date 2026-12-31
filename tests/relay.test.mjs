import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {parse} from 'parse5';
import {relayPage,relayEntrance,RELAY_PATH,RELAY_START,RELAY_DAY,RELAY_GROUP} from '../src/relay.mjs';
import {eventExpiry,eventIsCurrent} from '../public/assets/event-dates.js';

test('a cached relay entrance expires without a rebuild, including an open or restored tab, without fetching live events',async()=>{
 const source=(await readFile(new URL('../public/assets/events.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
 const end=Date.parse('2027-02-03T00:00:00+09:00');
 for(const trigger of ['timer','pageshow','visibilitychange','expired-load']){
  let now=trigger==='expired-load'?end:end-1000,scheduled;
  const pickup={dataset:{eventDate:'2027-02-02'},hidden:true,hasAttribute:()=>false};
  const handlers={};
  const document={hidden:false,querySelectorAll:selector=>selector==='[data-event-date]'?[pickup]:[],addEventListener:(event,fn)=>{handlers[event]=fn;}};
  vm.runInNewContext(source,{document,window:{addEventListener:(event,fn)=>{handlers[event]=fn;}},Date:{now:()=>now},eventExpiry,eventIsCurrent,
   setInterval:()=>1,clearTimeout:()=>{},setTimeout:(fn,delay)=>{scheduled={fn,delay};return 1;},
   fetch:()=>{assert.fail('The entrance must not request the live-events API');}
  });
  if(trigger!=='expired-load'){
   assert.equal(pickup.hidden,false);assert.equal(scheduled.delay,1000);
   now=end;
   if(trigger==='timer')scheduled.fn();else handlers[trigger]();
  }
  assert.equal(pickup.hidden,true,trigger);
 }
});

test('the relay entrance waits for January 12 in Japan, then appears without a rebuild',async()=>{
 const source=(await readFile(new URL('../public/assets/events.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
 const start=Date.parse('2027-01-12T00:00:00+09:00');
 let now=start-1000,scheduled;
 const entrance={dataset:{eventFrom:'2027-01-12',eventDate:'2027-02-02'},hidden:true,hasAttribute:()=>false};
 const document={hidden:false,querySelectorAll:selector=>selector==='[data-event-date]'?[entrance]:[],addEventListener(){}};
 vm.runInNewContext(source,{document,window:{addEventListener(){}},Date:{now:()=>now,parse:Date.parse},eventExpiry,eventIsCurrent,
  setInterval:()=>1,clearTimeout(){},setTimeout:(fn,delay)=>{scheduled={fn,delay};return 1;}});
 assert.equal(entrance.hidden,true);assert.equal(scheduled.delay,1000);
 now=start;scheduled.fn();
 assert.equal(entrance.hidden,false);
 now=Date.parse('2027-02-03T00:00:00+09:00');scheduled.fn();
 assert.equal(entrance.hidden,true);
});

test('the relay shows the credited WHITEBURN 5 photos and keeps the shared gallery link',()=>{
 const html=relayPage();
 const gallery=html.match(/<section [^>]*id="relay-digest"[\s\S]*?<\/section>/)?.[0];
 assert.ok(gallery);
 assert.ok(html.includes('href="#relay-digest"'));
 assert.doesNotMatch(gallery,/<iframe|<video|youtube/i);
 assert.doesNotMatch(html,/whiteburn-3-|kanda-myojin/);
 const source='https://ameblo.jp/tomastaff/entry-12988297800.html';
 const photos=part=>[...part.matchAll(/<figure class="relay-live-photo">([\s\S]*?)<\/figure>/g)].map(([,figure])=>{
  assert.match(figure,/<figcaption>.*撮影：松谷亮志.*<\/figcaption>/);
  assert.match(figure,/alt="[^"]+"/);
  const size=figure.includes('whiteburn-5-group.jpg')?'width="1840" height="1060"':'width="2000" height="1333"';
  assert.ok(figure.includes(size));
  return figure.match(/src="\/assets\/relay\/whiteburn-5-(\w+)\.jpg"/)[1];
 });
 const hero=html.slice(0,html.indexOf('class="container relay-jumps"'));
 assert.ok(hero.includes(source)&&gallery.includes(source));
 assert.deepEqual(photos(hero),['group']);
 assert.deepEqual(photos(gallery),['backstage','stage','vocal','group']);
});

test('every relay photo links to its full image and shares one accessible viewer',()=>{
 const html=relayPage();
 const links=[...html.matchAll(/<a class="relay-photo-open" href="([^"]+)"[^>]*>\s*<img src="([^"]+)"/g)];
 assert.equal(links.length,6);
 assert.equal(links.length,html.match(/<img /g).length);
 for(const [,href,src] of links)assert.equal(href,src);
 assert.equal(html.match(/<dialog /g).length,1);
 assert.match(html,/<dialog class="relay-viewer" aria-label="[^"]+">/);
 assert.match(html,/<button [^>]*data-photo-zoom/);
 assert.match(html,/<button [^>]*data-photo-close autofocus/);
 assert.match(html,/<button [^>]*data-photo-prev aria-label="前の写真"/);
 assert.match(html,/<button [^>]*data-photo-next aria-label="次の写真"/);
 assert.equal(html.match(/ data-photo-gallery/g).length,1);
});

test('relay photo arrows and swipes stay within the gallery and preserve zoom gestures',async()=>{
 const source=(await readFile(new URL('../public/assets/relay.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
 const element=(props={})=>({addEventListener(type,handler){this[type]=handler;},...props});
 const prev=element(),next=element(),zoom=element(),label={},position={},description={};
 const nav=element({querySelector:key=>({'[data-photo-prev]':prev,'[data-photo-next]':next,
  '[data-photo-position]':position,'[data-photo-description]':description})[key]});
 const frame=element({clientWidth:375,clientHeight:688,replaceChildren(image){this.firstElementChild=image;},
  contains:node=>node===frame||node===frame.firstElementChild,setPointerCapture(){}});
 let zoomed=false;
 const viewer=element({showModal(){this.open=true;},close(){this.open=false;},
  classList:{toggle:()=>zoomed=!zoomed,contains:()=>zoomed,remove:()=>{zoomed=false;}},
  querySelector:key=>({'.relay-viewer-frame':frame,'.relay-viewer-nav':nav,'[data-photo-label]':label,
    '[data-photo-zoom]':zoom,'[data-photo-close]':element()})[key]});
 const photo=href=>element({href,setAttribute(){},
  closest:()=>({querySelector:()=>({textContent:href,querySelector:()=>null})}),
  querySelector:()=>({cloneNode:()=>({alt:href,tagName:'IMG',getAttribute:()=>1600})})});
 const hero=photo('group'),single=photo('example');
 const live=['backstage','stage','vocal','group'].map(photo),shrine=['gate','grounds'].map(photo);
 const galleries=[live,shrine].map(links=>({querySelectorAll:()=>links}));
 const document={querySelector:key=>key==='.relay-viewer'?viewer:null,
  querySelectorAll:key=>({'[data-photo-gallery]':galleries,'.relay-photo-open':[hero,single,...live,...shrine]})[key]||[]};
 vm.runInNewContext(source,{document,window:element()});
 const click={preventDefault(){}};
 const check=(name,count)=>assert.deepEqual([viewer.open,frame.firstElementChild.alt,description.textContent,position.textContent],[true,name,name,count]);
 const down={pointerId:1,pointerType:'touch',target:frame,isPrimary:true,button:0,clientX:180,clientY:240};
 function swipe(dx,dy=0){
  frame.pointerdown(down);
  frame.pointerup({...down,clientX:180+dx,clientY:240+dy});
 }
 hero.click(click);check('group','4 / 4');
 next.click();check('backstage','1 / 4');
 prev.click();check('group','4 / 4');
 viewer.keydown({...click,key:'ArrowLeft'});check('vocal','3 / 4');
 viewer.keydown({...click,key:'ArrowRight'});check('group','4 / 4');
 swipe(-90,8);viewer.click({target:frame});check('backstage','1 / 4');
 swipe(100);check('group','4 / 4');
 swipe(20);swipe(-60,120);check('group','4 / 4');
 frame.pointerdown(down);frame.pointercancel();frame.pointerup({...down,clientX:80});check('group','4 / 4');
 zoom.click();swipe(-120);check('group','4 / 4');assert.ok(zoomed);
 prev.click();check('vocal','3 / 4');assert.ok(!zoomed);
 viewer.close();shrine[0].click(click);swipe(-80);check('grounds','2 / 2');assert.equal(label.textContent,'grounds');
 viewer.close();single.click(click);assert.ok(nav.hidden);
 swipe(100);viewer.keydown({...click,key:'ArrowRight'});check('example','1 / 1');
});

test('relay examples are labeled, copy targets are unique, and the confirmed group is linked',()=>{
 const html=relayPage();
 assert.equal(RELAY_START,'2027-01-12');assert.equal(RELAY_DAY,'2027-02-02');
 assert.match(html,/datetime="2027-01-12">2027年1月12日（火）</);
 assert.match(html,/実際の参加者の投稿ではありません/);assert.match(html,/AI生成/);
 assert.ok(html.includes(RELAY_GROUP));assert.match(html,/ファンによる自主企画/);
 const ids=new Set(),targets=[],links=[],editors=[];let cards=0,posts=0;
 const textOf=node=>node.value??(node.childNodes||[]).map(textOf).join('');
 function visit(node){
  const attrs=Object.fromEntries((node.attrs||[]).map(a=>[a.name,a.value]));
  if(attrs.id){assert.ok(!ids.has(attrs.id),'duplicate ID');ids.add(attrs.id);}
  if(attrs['data-relay-copy'])targets.push(attrs['data-relay-copy']);
  if(attrs.href?.startsWith('#'))links.push(attrs.href.slice(1));
  if(attrs.class==='relay-post-text'){
   posts++;
   const post=textOf(node);
   assert.ok(post.includes('#TOMA楽しみリレー #WHITEBURN6 #總水とおま'));
   assert.ok(post.endsWith('https://toma-oshikatsubu.pages.dev'+RELAY_PATH));
  }
  if((attrs.class||'').split(' ').includes('relay-example')){
   cards++;
   assert.match(textOf(node),/コピー用/);
   assert.match(textOf(node),/この例文をコピー/);
  }
  if(node.tagName==='textarea')editors.push(attrs);
  for(const c of node.childNodes||[])visit(c);
 }
 visit(parse(html));assert.equal(cards,6);assert.equal(targets.length,11);
 assert.equal(new Set(targets).size,targets.length);
 assert.equal(posts,8);
 assert.match(html,/コピーして使える投稿の見本/);
 assert.match(html,/ご自身のSNSやブログに貼り付けて/);
 assert.equal(editors.length,2);
 assert.ok(html.indexOf('id="'+editors[0].id+'"')<html.indexOf('id="examples"'));
 assert.ok(html.indexOf('id="'+editors[1].id+'"')>html.indexOf('id="relay-scenery"'));
 for(const editor of editors){
  assert.ok(ids.has(editor['aria-describedby']));
  assert.ok(html.includes('for="'+editor.id+'"'));
 }
 for(const id of [...targets,...links])assert.ok(ids.has(id),id);
 for(const id of ['how-to','relay-template','examples','gather','relay-live','relay-digest'])assert.ok(links.includes(id),id);
});
test('the relay leads to the beginner and fan video pages right after the first draft, outside the copied text',()=>{
 const html=relayPage();
 const next=html.match(/<nav class="container relay-next"[\s\S]*?<\/nav>/)?.[0];
 assert.ok(next);
 assert.deepEqual([...next.matchAll(/href="([^"]+)"/g)].map(match=>match[1]),['/start/','/videos/']);
 assert.ok(html.indexOf('data-relay-copy="relay-draft"')<html.indexOf(next));
 assert.ok(html.indexOf(next)<html.indexOf('id="examples"'));
});
test('the relay for WHITEBURN 6 replaces the post-show relay and leaves the schedule after February 2 in Japan',()=>{
 const during=Date.parse('2027-02-02T23:59:59.999+09:00'),after=during+1;
 const entrance=relayEntrance(during),page=relayPage(during);
 assert.ok(entrance.includes(RELAY_PATH));
 assert.match(entrance,/id="fan-projects" data-event-from="2027-01-12" data-event-date="2027-02-02" hidden/);
 assert.match(entrance,/1月12日（火）スタート/);
 assert.match(page,/<h1 id="relay-title">TOMA楽しみリレー<\/h1>/);
 for(const html of [entrance,page])assert.doesNotMatch(html,/楽しかったリレー|12\/22|2026-12|WHITEBURN5|神田明神へ/);
 assert.equal(relayEntrance(after),'');
 assert.match(page,/data-relay-closed [^>]*hidden>/);
 assert.match(relayPage(after),/data-relay-closed data-relay-until="2027-02-02">このリレーは終了しました/);
});
test('an open or restored relay page announces the end without a rebuild',async()=>{
 const source=(await readFile(new URL('../public/assets/relay.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
 let now=Date.parse('2027-02-02T23:59:59+09:00'),restore;
 const closed={dataset:{relayUntil:'2027-02-02'},hidden:true};
 vm.runInNewContext(source,{eventIsCurrent:date=>eventIsCurrent(date,now),
  document:{querySelector:key=>key==='[data-relay-closed]'?closed:null,querySelectorAll:()=>[]},
  window:{addEventListener:(name,fn)=>{if(name==='pageshow')restore=fn;}}});
 assert.equal(closed.hidden,true);
 now+=1000;restore();
 assert.equal(closed.hidden,false);
});
test('both editors share a plain-text draft and copy it only on request',async()=>{
 const source=(await readFile(new URL('../public/assets/relay.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
 let copied,restore;
 const status={};
 function composer(id){
  const note={value:'',addEventListener:(name,handler)=>{if(name==='input')note.update=handler;}};
  const message={textContent:''},editor={hidden:true};
  const draft={get innerText(){return '楽しみ！\n'+message.textContent+'\n#TOMA楽しみリレー';}};
  const button={textContent:'投稿文をコピー',dataset:{relayCopy:id},addEventListener:(name,handler)=>{if(name==='click')button.copy=handler;}};
  const elements={'[data-relay-editor]':editor,textarea:note,'[data-relay-message]':message,'[data-relay-copy]':button};
  return {note,message,editor,button,draft,querySelector:selector=>elements[selector]};
 }
 const top=composer('relay-draft'),bottom=composer('relay-draft-after-examples');
 const editors=[top,bottom];
 const buttons=editors.map(el=>el.button);
 vm.runInNewContext(source,{translate:x=>x,window:{addEventListener:(name,handler)=>{if(name==='pageshow')restore=handler;}},
  navigator:{clipboard:{writeText:async text=>{copied=text;}}},
  document:{
   querySelector:selector=>selector==='[data-relay-copy-status]'?status:null,
   querySelectorAll:selector=>selector==='[data-relay-composer]'?editors:selector==='[data-relay-copy]'?buttons:[],
   getElementById:id=>editors.find(el=>el.button.dataset.relayCopy===id).draft
  }
 });
 assert.ok(editors.every(({editor})=>!editor.hidden));
 for(const [from,to,text] of [[top,bottom,'  <大好き>\n最高だった！  '],[bottom,top,'あの歌声！🙌']]){
  copied=undefined;
  from.note.value=text;
  from.note.update();
  assert.equal(from.note.value,text);
  assert.equal(to.note.value,text);
  assert.ok(editors.every(el=>el.message.textContent===text.trim()));
  assert.ok(buttons.every(button=>button.textContent==='投稿文をコピー'));
  assert.equal(copied,undefined);
  await to.button.copy();
  assert.equal(copied,'楽しみ！\n'+text.trim()+'\n#TOMA楽しみリレー');
  assert.equal(to.button.textContent,'コピーしました');
 }
 bottom.note.value='';bottom.note.update();
 assert.ok(editors.every(el=>!el.note.value&&!el.message.textContent));
 bottom.note.value='戻る操作で復元した下書き';restore();
 assert.equal(top.note.value,bottom.note.value);
 assert.equal(top.message.textContent,bottom.note.value);
});
test('copy buttons copy only on a user click and preserve the post text and shared hashtags',async()=>{
 const source=(await readFile(new URL('../public/assets/relay.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
 const text='バトン受け取った！🙌\n12/22、楽しみ！\n#TOMA楽しみリレー #WHITEBURN6';
 for(const blocked of [false,true]){
  let handler,copied=null,selected=false;
  const status={textContent:''},target={innerText:text},button={dataset:{relayCopy:'post'},hidden:true,addEventListener:(name,fn)=>{handler=fn;}};
  vm.runInNewContext(source,{translate:x=>x,
   navigator:{clipboard:{writeText:async value=>{if(blocked)throw Error('unavailable');copied=value;}}},
   document:{querySelector:selector=>selector==='[data-relay-copy-status]'?status:null,querySelectorAll:selector=>selector==='[data-relay-copy]'?[button]:[],getElementById:()=>target,addEventListener:()=>{},createRange:()=>({selectNodeContents:node=>{assert.equal(node,target);selected=true;}})},
   window:{addEventListener:()=>{},getSelection:()=>({removeAllRanges:()=>{},addRange:()=>{}})}
  });
  assert.equal(button.hidden,false);assert.equal(copied,null);
  await handler();
  if(blocked){assert.equal(selected,true);assert.match(status.textContent,/手動でコピー/);}
  else{assert.equal(copied,text);assert.match(button.textContent,/コピーしました/);}
 }
});
