import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {analyticsLinkEvent,trackAnalyticsLinks} from '../public/assets/analytics-events.js';
import {analyticsDom,analyticsAnchor} from './support/analytics-dom.mjs';

const origin='https://toma-oshikatsubu.pages.dev';
const links={
  membership:'https://ws.formzu.net/sfgen/S488493374/',
  fanclub:'https://tomasource.hp.peraichi.com/tomabox',
  otoMikuji:'https://toma-oto-mikuji.pages.dev/',
  officialYoutube:['https://www.youtube.com/@TomaSource','https://www.youtube.com/@toma5271'],
};
const eventFor=(html,language='ja')=>analyticsLinkEvent(analyticsAnchor(html),{href:origin+'/videos/',language,links});

test('membership and ticket clicks are distinct key-event candidates; albums are ordinary shop links',()=>{
  assert.deepEqual(eventFor(`<section class="membership-panel"><a href="${links.membership}?private=secret#section">申込</a></section>`),{
    name:'membership_form_click',parameters:{link_category:'membership_form',link_position:'join_section',site_language:'ja'},
  });
  assert.deepEqual(eventFor('<article class="term-card"><a data-analytics-category="ticket" href="https://pienipisara2.thebase.in/items/159042344">VIP</a></article>','en'),{
    name:'ticket_link_click',parameters:{link_category:'ticket',link_position:'glossary',site_language:'en'},
  });
  assert.deepEqual(eventFor('<a href="https://pienipisara2.thebase.in/items/27587142">アルバム</a>'),{
    name:'site_link_click',parameters:{link_category:'official_shop',link_position:'content',site_language:'ja'},
  });
  assert.equal(eventFor('<a href="https://ws.formzu.net.example.com/sfgen/S488493374/">different host</a>').name,'site_link_click');
});

test('fan names survive dynamic URLs, escaping and translation; unrelated clicks do not carry fan names',()=>{
  for(const href of ['https://www.youtube.com/@test','https://www.youtube.com/watch?v=updated']) {
    for(const language of ['ja','en','zh-Hans','zh-Hant']) {
      assert.deepEqual(eventFor(`<article class="channel-card" data-analytics-fan-channel="公開チャンネル &amp; &quot;Music&quot;"><div data-channel-latest><a href="${href}">最新動画</a></div></article>`,language),{
        name:'site_link_click',parameters:{link_category:'fan_youtube',link_position:'fan_card',site_language:language,fan_channel:'公開チャンネル & "Music"'},
      });
    }
  }
  const home=analyticsAnchor('<div data-random-channels><a data-analytics-fan-channel="公開チャンネル" href="/videos/#channel-1">紹介</a></div>');
  assert.deepEqual(analyticsLinkEvent(home,{href:origin+'/',language:'ja',links}),{
    name:'site_link_click',parameters:{link_category:'fan_profile',link_position:'home_fans',site_language:'ja',fan_channel:'公開チャンネル'},
  });
  assert.equal(eventFor('<footer class="footer"><a href="/club/">入部案内</a></footer>').parameters.fan_channel,undefined);
  assert.equal(eventFor('<a href="/club/">入部案内</a>').name,'site_link_click','internal introduction is not a form click');
});

test('official videos, community destinations and positions are classified without transmitting raw URLs or text',()=>{
  for(const wrapper of ['data-official-video','data-official-latest','data-youtube-schedule']) {
    assert.equal(eventFor(`<div ${wrapper}><a href="https://www.youtube.com/watch?v=latest">secret text</a></div>`).parameters.link_category,'official_youtube');
  }
  for(const [href,category] of [
    [links.officialYoutube[0],'official_youtube'],[links.fanclub,'tomabox'],[links.otoMikuji,'oto_mikuji'],
    ['https://www.youtube.com/watch?v=interview','youtube'],
    ['https://www.facebook.com/groups/535284548917832','community_facebook'],
    ['https://ameblo.jp/osikatutoma/entry-example.html','blog'],['https://source-toma.earth/event/','official_site'],
  ]) {
    const detail=eventFor(`<footer class="footer"><a href="${href}?email=secret#secret">secret link text</a></footer>`);
    assert.equal(detail.parameters.link_category,category);
    assert.equal(detail.parameters.link_position,'footer');
    assert.ok(!JSON.stringify(detail).includes('secret'));
    assert.deepEqual(Object.keys(detail.parameters).sort(),['link_category','link_position','site_language']);
  }
});

test('same-page anchors, downloads, credentials and non-web actions are not measured',()=>{
  for(const href of ['#channel-1','/videos/?q=private','mailto:private@example.com','tel:0000000','javascript:void(0)','https://user:password@example.com/']){
    assert.equal(eventFor(`<a href="${href}">ignored</a>`),null,href);
  }
  assert.equal(eventFor('<a download href="/assets/file.zip">download</a>'),null);
});

test('delegation measures newly inserted links and nested targets once, while preserving navigation and opt-out',()=>{
  const listeners={},sent=[];
  let allowed=true;
  trackAnalyticsLinks({addEventListener:(type,fn)=>{listeners[type]=fn;}},{href:origin+'/club/',language:'ja',links,canTrack:()=>allowed,send:(...args)=>sent.push(args)});
  // The DOM is created after listeners are attached, just like an automatic refresh.
  const nodes=analyticsDom(`<div class="membership-panel"><a href="${links.membership}"><span>入部</span></a></div>`);
  const target=nodes.find(node=>node.tagName==='span');
  const click={type:'click',button:0,isTrusted:true,defaultPrevented:false,target,preventDefault(){assert.fail('navigation must not be delayed');}};
  listeners.click(click);
  listeners.auxclick({...click,type:'auxclick',button:0});
  assert.equal(sent.length,1);
  assert.equal(sent[0][0],'membership_form_click');
  listeners.auxclick({...click,type:'auxclick',button:1});
  assert.equal(sent.length,2,'middle click counts once');
  for(const ignored of [{isTrusted:false},{defaultPrevented:true},{button:2}])listeners.click({...click,...ignored});
  const hidden=analyticsAnchor(`<div hidden><a href="${links.membership}">hidden</a></div>`);
  listeners.click({...click,target:hidden});
  allowed=false;listeners.click(click);
  assert.equal(sent.length,2);
});

test('generated pages provide channel metadata and ticket annotations consistently in all four languages',async()=>{
  const channels=JSON.parse(await fs.readFile(new URL('../content/channels.json',import.meta.url),'utf8'));
  for(const prefix of ['','en/','zh-hans/','zh-hant/']) {
    const read=async file=>analyticsDom(await fs.readFile(new URL('../dist/'+prefix+file,import.meta.url),'utf8'));
    const fans=await read('videos/index.html');
    const cards=fans.filter(node=>(node.getAttribute('class')||'').split(' ').includes('channel-card'));
    assert.equal(cards.length,channels.length);
    assert.deepEqual(new Set(cards.map(node=>node.dataset.analyticsFanChannel)),new Set(channels.map(c=>c.name)));
    const settings=fans.find(node=>node.hasAttribute('data-analytics-links'));
    assert.equal(JSON.parse(settings.dataset.analyticsLinks).membership,links.membership);
    const terms=await read('words/index.html');
    const tickets=terms.filter(node=>node.dataset.analyticsCategory==='ticket');
    assert.equal(tickets.length,6);
    for(const link of tickets)assert.equal(new URL(link.getAttribute('href')).hostname,'pienipisara2.thebase.in');
    const album=terms.find(node=>node.tagName==='a'&&node.getAttribute('href')==='https://pienipisara2.thebase.in/items/27587142');
    assert.ok(album);assert.equal(album.dataset.analyticsCategory,undefined);
    const schedule=await read('schedule/index.html');
    assert.equal(schedule.filter(node=>node.dataset.analyticsCategory==='ticket').length,1);
  }
});
