import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {eventExpiry} from '../public/assets/event-dates.js';
import {countdownToma,liveEventSection} from '../src/live-events.mjs';
import {relayPage} from '../src/relay.mjs';

const deadline=Date.parse('2026-12-31T00:00:00+09:00');
const end=Date.parse('2027-01-01T00:15:00+09:00');

test('the show guide links directly to the three new glossary entries',async()=>{
  const terms=JSON.parse(await fs.readFile(new URL('../content/terms.json',import.meta.url),'utf8'));
  const guide=liveEventSection({},deadline);
  for(const id of ['keu','kamiori','tenmarche-talk']){
    assert.equal(terms.filter(item=>item.id===id).length,1);
    assert.ok(guide.includes('href="/words/#'+id+'"'));
  }
});

test('COUNT DOWN TOMA entries close independently of the show, in Japan time',()=>{
  const form='https://forms.gle/UthCv34D8wFpUQDL6';
  assert.ok(countdownToma(deadline-1).includes(form));
  assert.ok(!countdownToma(deadline).includes(form));
  assert.match(countdownToma(end-1),/tomastaff\/entry-12988368876\.html/);
  assert.equal(countdownToma(end),'');
});

test('COUNT DOWN TOMA shows the revised 23:45 start and the official stream',()=>{
  const html=countdownToma(deadline-1);
  assert.match(html,/datetime="2026-12-31T23:45:00\+09:00">12月31日（木）23:45</);
  assert.doesNotMatch(html,/23:30/);
  assert.match(html,/watch\?v=sk-fLU-Ybpk/);
  assert.match(html,/振り返り視聴は、1月7日（木）23:59（日本時間）まで/);
});

test('an open schedule hides the form, then the whole feature at 00:15 JST',async()=>{
  const source=(await fs.readFile(new URL('../public/assets/events.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
  let now=deadline-1000,timer;
  const handlers={};
  const entry={dataset:{eventDate:'2026-12-30'},hasAttribute:()=>false,hidden:true};
  const show={dataset:{eventUntil:'2027-01-01T00:15:00+09:00'},hasAttribute:()=>false,hidden:true};
  const document={querySelectorAll:key=>({'[data-event-date]':[entry],'[data-event-until]':[show]})[key]||[],addEventListener(){}};
  vm.runInNewContext(source,{document,window:{addEventListener:(name,fn)=>{handlers[name]=fn;}},
    Date:class extends Date{static now(){return now;}},eventExpiry,
    setInterval:()=>1,clearTimeout(){},setTimeout:(fn,delay)=>{timer={fn,delay};return 1;}});
  assert.equal(entry.hidden,false);assert.equal(show.hidden,false);assert.equal(timer.delay,1000);
  now=deadline;timer.fn();
  assert.equal(entry.hidden,true);assert.equal(show.hidden,false);assert.equal(timer.delay,86400000);
  now=end-1000;handlers.pageshow();
  assert.equal(show.hidden,false);assert.equal(timer.delay,1000);
  now=end;timer.fn();assert.equal(show.hidden,true);
});

test('the relay links to the 29th reading continuation and the original project',()=>{
  const html=relayPage();
  assert.match(html,/href="#divine-link-project"/);
  const section=html.split('id="divine-link-project"')[1].split('</section>')[0];
  assert.match(section,/4時間半/);
  assert.match(section,/datetime="2026-12-29T21:00:00\+09:00"/);
  assert.match(section,/embed\/rG4ga2traOE/);
  assert.match(section,/watch\?v=rG4ga2traOE/);
  assert.doesNotMatch(section,/Oy6tWHgbA2c/);
  for(const post of ['12988316072','12987911038','12987877312'])assert.ok(section.includes('entry-'+post+'.html'));
});
