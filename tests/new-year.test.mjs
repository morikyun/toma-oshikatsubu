import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {NEW_YEAR_START,NEW_YEAR_END,newYearHead,newYearGreeting,newYearFortune,newYearArt} from '../src/new-year.mjs';

const start=Date.parse(NEW_YEAR_START),end=Date.parse(NEW_YEAR_END);

test('builds after January 7 in Japan leave out every New Year part',()=>{
  const parts=now=>[newYearHead(now),newYearGreeting(now),newYearFortune('https://example.com/',now),newYearArt(now)];
  assert.ok(parts(end-1).every(Boolean));
  assert.deepEqual(parts(end),['','','','']);
});

test('the New Year look switches on and off at midnight in Japan without a new build',async()=>{
  const source=await fs.readFile(new URL('../public/assets/new-year.js',import.meta.url),'utf8');
  let now=start-1000,timer;
  const handlers={},page={dataset:{}};
  const document={currentScript:{dataset:{from:NEW_YEAR_START,until:NEW_YEAR_END}},documentElement:page,addEventListener(){}};
  vm.runInNewContext(source,{document,addEventListener:(name,fn)=>{handlers[name]=fn;},
    Date:class extends Date{static now(){return now;}},clearTimeout(){},setTimeout:(fn,delay)=>{timer={fn,delay};return 1;}});
  assert.equal(page.dataset.season,undefined);assert.equal(timer.delay,1000);
  now=start;timer.fn();assert.equal(page.dataset.season,'new-year');assert.equal(timer.delay,86400000);
  now=end-1000;handlers.pageshow();assert.equal(page.dataset.season,'new-year');assert.equal(timer.delay,1000);
  now=end;timer.fn();assert.equal(page.dataset.season,undefined);
});

test('the New Year styles never touch the page outside the season',async()=>{
  const css=await fs.readFile(new URL('../public/assets/new-year.css',import.meta.url),'utf8');
  for(const [,selector] of css.matchAll(/(?:^|[},/\n])\s*([^{}@/]*\.(?:hero|site-note|home-news|sound-art|art-caption)\b[^{}]*)\{/g))
    for(const part of selector.split(','))assert.match(part,/html\[data-season="new-year"\]/);
});
