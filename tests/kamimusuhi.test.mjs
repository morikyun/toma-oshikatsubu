import test from 'node:test';
import assert from 'node:assert/strict';
import {kamimusuhiFeature} from '../src/kamimusuhi.mjs';

const end=Date.parse('2027-01-12T00:00:00+09:00');

test('the Kamimusuhi feature stays through January 11 in Japan, then disappears',()=>{
  assert.match(kamimusuhiFeature(end-1),/data-event-date="2027-01-11" hidden/);
  assert.equal(kamimusuhiFeature(end),'');
});

test('the Kamimusuhi feature gives the official details without linking to ticket sales',()=>{
  const html=kamimusuhiFeature(end-1);
  for(const text of ['13:00開演','くくる糸満 大ホール','6,600円','オンライン配信はありません。'])assert.ok(html.includes(text));
  assert.doesNotMatch(html,/thebase\.in|forms\.gle/);
});

test('each talk topic opens the official stream at the time shown',()=>{
  const links=[...kamimusuhiFeature(end-1).matchAll(/watch\?v=dcQ7wrlgCEw&amp;t=(\d+)s"[^>]*>.*?translate="no">(\d+):(\d+)</g)];
  assert.equal(links.length,4);
  for(const [,seconds,minute,second] of links)assert.equal(Number(seconds),Number(minute)*60+Number(second));
});
