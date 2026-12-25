import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {analyticsSettings} from '../src/analytics-service.mjs';
import {setupAnalytics,analyticsPageUrl} from '../public/assets/analytics.js';
import {analyticsAnchor} from './support/analytics-dom.mjs';

const origin='https://toma-oshikatsubu.pages.dev';
const id='G-L9WT1MEXKG';
const preferenceKey='toma-analytics-disabled';
const request=(country,url=origin+'/api/analytics-settings',method='GET')=>{
  const req=new Request(url,{method,headers:{'CF-IPCountry':'JP'}});
  if(country!==undefined)Object.defineProperty(req,'cf',{value:{country}});
  return req;
};

test('analytics uses trusted edge country metadata and never caches visitor-specific decisions',async()=>{
  for(const country of ['JP','US','TW']){
    const response=analyticsSettings(request(country),origin);
    assert.deepEqual(await response.json(),{enabled:true});
    assert.match(response.headers.get('cache-control'),/private, no-store/);
    assert.equal(response.headers.get('cdn-cache-control'),'no-store');
    assert.equal(response.headers.get('access-control-allow-origin'),null);
  }
  for(const country of ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH',undefined,'XX','T1','',null,'jp']){
    assert.deepEqual(await analyticsSettings(request(country),origin).json(),{enabled:false},String(country));
  }
  for(const url of ['https://abc.toma-oshikatsubu.pages.dev','http://127.0.0.1:4178','https://toma-oshikatsubu.pages.dev.example.com','http://toma-oshikatsubu.pages.dev']){
    assert.deepEqual(await analyticsSettings(request('JP',url),origin).json(),{enabled:false});
  }
  assert.equal(analyticsSettings(request('JP',undefined,'POST'),origin).status,405);
  assert.equal(await analyticsSettings(request('JP',undefined,'HEAD'),origin).text(),'');
  const euTerritory=request('GF');
  euTerritory.cf.isEUCountry='1';
  assert.deepEqual(await analyticsSettings(euTerritory,origin).json(),{enabled:false});
});

function browser({url=origin+'/privacy/',disabled=false,storageFails=false,privacySignal,language='ja',enabled=true,fetcher}={}){
  const values=new Map(disabled?[[preferenceKey,'true']]:[]);
  const scripts=[],requests=[],cookies=[],listeners={},documentListeners={};
  const buttons=['off','on'].map(choice=>({dataset:{analyticsChoice:choice},addEventListener(type,fn){this[type]=fn;}}));
  const states=['default','off','unavailable','error'].map(state=>({dataset:{analyticsState:state},hidden:true}));
  const controls={hidden:true,querySelectorAll:s=>s==='[data-analytics-state]'?states:buttons};
  const win={
    location:Object.assign(new URL(url),{reload(){win.reloaded=true;}}),
    navigator:{languages:[language],...(privacySignal||{})},
    sessionStorage:{getItem:()=>null},
    localStorage:{getItem:key=>{if(storageFails)throw Error('storage blocked');return values.get(key)||null;},setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)},
    addEventListener:(type,fn)=>{listeners[type]=fn;},
    fetch:async(...args)=>{requests.push(args);return fetcher?fetcher(...args):Response.json({enabled});},
  };
  const doc={
    title:'プライバシーポリシー',referrer:'https://example.org/path/?email=private#secret',
    body:{dataset:{page:'privacy'}},
    documentElement:{lang:new URL(url).pathname.split('/')[1]==='en'?'en':'ja'},
    addEventListener:(type,fn)=>{documentListeners[type]=fn;},
    querySelector:s=>s==='script[data-analytics-id]'?{dataset:{analyticsId:id,analyticsOrigin:origin,analyticsLinks:JSON.stringify({membership:'https://ws.formzu.net/sfgen/S488493374/'})}}:controls,
    createElement:()=>({}),head:{appendChild:s=>scripts.push(s)},
    set cookie(value){cookies.push(value);},
  };
  return {win,doc,values,scripts,requests,cookies,listeners,documentListeners,buttons,states,controls};
}

test('production loads the supplied GA4 destination once, with advertising disabled and URL details removed',async()=>{
  const b=browser({url:origin+'/privacy/?email=private&lang=ja#secret'});
  await setupAnalytics(b.win,b.doc);
  await setupAnalytics(b.win,b.doc);
  assert.equal(b.requests.length,1);
  assert.equal(b.requests[0][0],'/api/analytics-settings');
  assert.equal(b.requests[0][1].cache,'no-store');
  assert.equal(b.scripts.length,1);
  assert.equal(b.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id='+id);
  assert.equal(b.scripts[0].async,true);
  const calls=b.win.dataLayer.map(args=>Array.from(args));
  assert.deepEqual(calls.map(call=>call[0]),['consent','set','js','event']);
  assert.deepEqual(calls[0],['consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}]);
  const [,options]=calls.find(call=>call[0]==='set');
  assert.equal(options.allow_google_signals,false);
  assert.equal(options.allow_ad_personalization_signals,false);
  assert.equal(options.cookie_domain,b.win.location.hostname);
  assert.equal(options.cookie_expires,365 * 24 * 60 * 60);
  assert.equal(options.cookie_update,false);
  assert.equal(options.send_page_view,false);
  assert.equal(options.page_location,origin+'/privacy/');
  assert.equal(options.page_referrer,'https://example.org/path/');
  assert.equal(options.site_language,'ja');
  assert.deepEqual(calls[3],['event','page_view',{
    send_to:id,page_location:origin+'/privacy/',page_referrer:'https://example.org/path/',
    page_title:b.doc.title,site_language:'ja',
  }]);
  assert.ok(!JSON.stringify(calls).includes('private'));
});

test('preview, localhost, language redirects, stored opt-outs and browser signals cause no analytics requests',async()=>{
  for(const options of [
    {url:'https://abc.toma-oshikatsubu.pages.dev/privacy/'},
    {url:'http://127.0.0.1:4178/privacy/'},
    {language:'en'}, {disabled:true}, {storageFails:true},
    {privacySignal:{globalPrivacyControl:true}}, {privacySignal:{doNotTrack:'1'}},
  ]){
    const b=browser(options);
    await setupAnalytics(b.win,b.doc);
    assert.equal(b.requests.length,0,JSON.stringify(options));
    assert.equal(b.scripts.length,0,JSON.stringify(options));
    assert.equal(b.win.dataLayer,undefined);
    assert.equal(b.documentListeners.click,undefined);
  }
  const b=browser({url:origin+'/en/privacy/',language:'en'});
  await setupAnalytics(b.win,b.doc);
  assert.equal(b.scripts.length,1,'the final translated page is measured');
  assert.equal(b.win.dataLayer.at(-1)[2].site_language,'en');
});

test('404 pages never queue a page view',async()=>{
  const b=browser({url:origin+'/404.html'});
  b.doc.body.dataset.page='404';
  await setupAnalytics(b.win,b.doc);
  assert.equal(b.requests.length,0);
  assert.equal(b.win.dataLayer,undefined);
});

test('excluded regions, failed settings and non-boolean responses never load Google',async()=>{
  for(const fetcher of [
    async()=>Response.json({enabled:false}),
    async()=>Response.json({enabled:'true'}),
    async()=>new Response('unavailable',{status:503}),
    async()=>new Response('not json'),
    async()=>{throw Error('offline');},
  ]){
    const b=browser({fetcher});
    await setupAnalytics(b.win,b.doc);
    assert.equal(b.scripts.length,0);
    assert.equal(b.win.dataLayer,undefined);
    assert.equal(b.documentListeners.click,undefined);
    assert.equal(b.states.find(s=>s.dataset.analyticsState==='unavailable').hidden,false);
  }
});

test('opting out during startup prevents loading; the choice persists and can be cleared',async()=>{
  let resolve;
  const b=browser({fetcher:()=>new Promise(done=>{resolve=done;})});
  const boot=setupAnalytics(b.win,b.doc);
  b.buttons[0].click();
  resolve(Response.json({enabled:true}));
  await boot;
  assert.equal(b.scripts.length,0);
  assert.equal(b.win.dataLayer,undefined);
  assert.equal(b.values.get(preferenceKey),'true');
  assert.equal(b.win['ga-disable-'+id],true);
  assert.ok(b.cookies.some(cookie=>cookie.startsWith('_ga_L9WT1MEXKG=; Max-Age=0')));
  assert.equal(b.states.find(s=>s.dataset.analyticsState==='off').hidden,false);
  b.buttons[1].click();
  assert.equal(b.values.has(preferenceKey),false);
  assert.equal(b.win.reloaded,true);
});

test('opting out stops an already loaded tag, including changes in another tab and storage write failures',async()=>{
  for(const mode of ['button','storage','write-failure','cookies-blocked']){
    const b=browser();
    await setupAnalytics(b.win,b.doc);
    const click={type:'click',button:0,isTrusted:true,target:analyticsAnchor('<a href="https://ws.formzu.net/sfgen/S488493374/">入部</a>')};
    b.documentListeners.click(click);
    assert.deepEqual(Array.from(b.win.dataLayer.at(-1)),['event','membership_form_click',{
      link_category:'membership_form',link_position:'content',site_language:'ja',send_to:id,
    }]);
    const before=b.win.dataLayer.length;
    if(mode==='write-failure')b.win.localStorage.setItem=()=>{throw Error('full');};
    if(mode==='cookies-blocked')Object.defineProperty(b.doc,'cookie',{set(){throw Error('cookies blocked');}});
    if(mode==='storage'){
      b.values.set(preferenceKey,'true');b.listeners.storage({key:preferenceKey});
    }else b.buttons[0].click();
    assert.equal(b.win['ga-disable-'+id],true,mode);
    b.documentListeners.click(click);
    assert.equal(b.win.dataLayer.length,before,'opting out stops custom events as well');
    if(mode==='write-failure')assert.equal(b.states.find(s=>s.dataset.analyticsState==='error').hidden,false);
    else assert.equal(b.values.get(preferenceKey),'true');
  }
});

test('the managed tag sees automatic views disabled at initialization, even on concurrent startup',async()=>{
  const b=browser();
  const views=[];
  // The stream starts on 'js'. A later config cannot undo a view already sent.
  b.doc.head.appendChild=()=>{
    let autoView=true;
    for(const [command,value,params] of b.win.dataLayer){
      if(command==='set' && 'send_page_view' in value)autoView=value.send_page_view;
      if(command==='js' && autoView)views.push('automatic');
      if(command==='event' && value==='page_view')views.push(params.site_language);
    }
  };
  await Promise.all([setupAnalytics(b.win,b.doc),setupAnalytics(b.win,b.doc)]);
  assert.deepEqual(views,['ja']);
});

test('page views carry the displayed language before any click, including choices different from the browser',async()=>{
  for(const language of ['ja','en','zh-Hans','zh-Hant']) {
    const path=language==='ja'?'/privacy/?lang=ja':`/${language.toLowerCase()}/privacy/`;
    const b=browser({url:origin+path,language:language==='en'?'ja':'en'});
    b.doc.documentElement.lang=language;
    await setupAnalytics(b.win,b.doc);
    const defaults=b.win.dataLayer.find(args=>args[0]==='set')[1];
    assert.equal(defaults.site_language,language);
    const events=()=>b.win.dataLayer.filter(args=>args[0]==='event').map(args=>[args[1],args[2].site_language]);
    assert.deepEqual(events(),[['page_view',language]]);
    b.documentListeners.click({type:'click',button:0,isTrusted:true,target:analyticsAnchor('<a href="/club/">案内</a>')});
    assert.deepEqual(events(),[['page_view',language],['site_link_click',language]]);
  }
});

test('analytics URL sanitization rejects non-web URLs and removes query, fragments and credentials',()=>{
  assert.equal(analyticsPageUrl('https://name:password@example.com/page?q=test#section'),'https://example.com/page');
  for(const url of ['', 'invalid', 'javascript:alert(1)', 'file:///private'])assert.equal(analyticsPageUrl(url),'');
});

test('the built worker exposes the settings route without needing YouTube credentials or KV',async()=>{
  const worker=(await import('../dist/_worker.js')).default;
  assert.deepEqual(await (await worker.fetch(request('JP'),{})).json(),{enabled:true});
  assert.deepEqual(await (await worker.fetch(request('DE'),{})).json(),{enabled:false});
  const headers=await fs.readFile(new URL('../public/_headers',import.meta.url),'utf8');
  assert.ok(!headers.includes('unsafe-inline')&&!headers.includes('unsafe-eval'));
  assert.match(headers,/script-src 'self' https:\/\/www.googletagmanager.com;/);
});

test('every localized page includes exactly one local analytics initializer and no competing GTM tag',async()=>{
  const root=new URL('../dist/',import.meta.url);
  const entries=await fs.readdir(root,{recursive:true});
  const htmlFiles=entries.filter(name=>name.endsWith('.html'));
  assert.equal(htmlFiles.length,68); // 17 routes in each of the 4 languages
  for(const file of htmlFiles){
    const html=await fs.readFile(new URL(file,root),'utf8');
    assert.equal((html.match(/data-analytics-id="G-L9WT1MEXKG"/g)||[]).length,1,file);
    assert.ok(html.includes('src="/assets/analytics.js?'),file);
    assert.ok(!html.includes('googletagmanager.com/gtm.js'),file);
  }
});
