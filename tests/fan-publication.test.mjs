import test from 'node:test';
import assert from 'node:assert/strict';
import {fetchChannelUpdates,createHandler,CHANNEL_TTL,sortChannels} from '../src/youtube-service.mjs';
import {latestVideo} from '../public/assets/youtube-views.js';
import {mergeChannelUpdates} from '../public/assets/channel-updates.js';

const now=Date.parse('2026-12-03T03:00:00Z');
const checkedAt=new Date(now).toISOString();
const channels=Array.from({length:5},(_,i)=>({channelId:'UC'+String(i).repeat(22),name:'Channel '+i,id:'channel-'+i}));
const id=n=>String(n).padStart(11,'0');
const video=(n,channel=channels[0],publishedAt='2026-12-01T01:00:00Z')=>({
  id:id(n),snippet:{channelId:channel.channelId,title:'通常動画 '+n,publishedAt,liveBroadcastContent:'none'},
  status:{privacyStatus:'public',uploadStatus:'processed'}
});
const saved=(n,channel=channels[0])=>({id:id(n),channelId:channel.channelId,title:'確認済み動画',format:'video',publicationStatus:'published',publishedAt:'2026-11-01T01:00:00Z'});
const oldItem=(latest,channel=channels[0])=>({channelId:channel.channelId,latest,checkedAt:'2026-11-02T00:00:00Z',status:'ok'});
const rss=(rows,channelId)=>'<feed>'+rows.filter(v=>v.feedChannelId===channelId || (!v.feedChannelId && v.snippet.channelId===channelId)).map(v=>
  `<entry><yt:channelId>${channelId}</yt:channelId><yt:videoId>${v.id}</yt:videoId><title>RSS title</title><published>2026-12-02T00:00:00Z</published><link rel="alternate" href="https://www.youtube.com/${v.short?'shorts/'+v.id:'watch?v='+v.id}"/></entry>`).join('')+'</feed>';
const mock=(rows,{calls=[],feedFailure=[],apiFailure=false,omit=[]}={})=>async url=>{
  const u=new URL(url);calls.push(u);
  if(u.pathname==='/feeds/videos.xml'){
    const cid=u.searchParams.get('channel_id');if(feedFailure.includes(cid))throw Error('feed unavailable');
    return new Response(rss(rows.filter(v=>!v.onlyApi),cid));
  }
  assert.equal(u.origin+u.pathname,'https://www.googleapis.com/youtube/v3/videos');
  assert.equal(u.searchParams.get('part'),'snippet,status,liveStreamingDetails');
  const batch=u.searchParams.get('id').split(',');assert.ok(batch.length<=50);
  if(apiFailure===true || (typeof apiFailure==='function' && apiFailure(batch)))throw Error('private-api-key');
  return Response.json({items:rows.filter(v=>batch.includes(v.id) && !omit.includes(v.id))});
};
const request=()=>new Request('https://site.test/api/channels');
const kv=()=>{const values=new Map();return {get:async key=>values.get(key),put:async(key,value)=>values.set(key,JSON.parse(value))};};

test('fan videos exclude reservations with past RSS dates, active streams and non-public videos, then appear after completion',async()=>{
  const short={...video(0),short:true};
  const upcoming=video(1);upcoming.snippet.liveBroadcastContent='upcoming';upcoming.liveStreamingDetails={scheduledStartTime:'2026-12-07T11:00:00Z'};
  const live=video(2);live.snippet.liveBroadcastContent='live';live.liveStreamingDetails={actualStartTime:'2026-12-02T10:00:00Z'};
  const pending={...video(3),liveStreamingDetails:{scheduledStartTime:'2026-12-02T00:00:00Z'}};
  const archive={...video(4),liveStreamingDetails:{actualEndTime:'2026-12-01T02:00:00Z'}};
  const regular=video(5,channels[0],'2026-11-30T00:00:00Z');regular.snippet.title='30秒の通常動画 #shorts';
  const future=video(6,channels[0],'2026-12-04T00:00:00Z');
  const privateVideo=video(7);privateVideo.status.privacyStatus='private';
  const futureEnd={...video(8),liveStreamingDetails:{actualEndTime:'2026-12-04T00:00:00Z'}};
  const foreign={...video(9,channels[1]),feedChannelId:channels[0].channelId};
  const processing=video(10);processing.status.uploadStatus='uploaded';
  const deleted=video(11),unlisted=video(12);unlisted.status.privacyStatus='unlisted';
  const rows=[short,upcoming,live,pending,archive,regular,future,privateVideo,futureEnd,foreign,processing,deleted,unlisted],calls=[];
  const result=await fetchChannelUpdates([channels[0]],{},mock(rows,{calls,omit:[deleted.id]}),now,'fake-key');
  assert.equal(result.items[0].latest.id,archive.id);
  assert.equal(result.items[0].latest.publishedAt,archive.snippet.publishedAt,'sort by actual public metadata, not the RSS reservation date');
  assert.equal(result.items[0].latest.publicationStatus,'published');
  assert.equal(calls.filter(u=>u.pathname.endsWith('/videos')).length,1);
  assert.ok(!calls.at(-1).searchParams.get('id').split(',').includes(short.id));
  assert.ok(!JSON.stringify(result).includes('fake-key'));
  const normal=await fetchChannelUpdates([channels[0]],{},mock([short,upcoming,regular]),now,'fake-key');
  assert.equal(normal.items[0].latest.id,regular.id,'a #shorts title is not a Shorts classification');
  upcoming.snippet.liveBroadcastContent='none';upcoming.snippet.publishedAt='2026-12-03T01:00:00Z';
  upcoming.liveStreamingDetails={actualEndTime:'2026-12-03T02:00:00Z'};
  const completed=await fetchChannelUpdates([channels[0]],result,mock(rows,{omit:[deleted.id]}),now,'fake-key');
  assert.equal(completed.items[0].latest.id,upcoming.id);
});

test('API failure retains only verified public videos, while explicit rejection or Shorts conversion clears a previous result',async()=>{
  const last=saved(20),previous={checkedAt,items:[oldItem(last)]};
  const failed=await fetchChannelUpdates([channels[0]],previous,mock([video(21)],{apiFailure:true}),now,'key');
  assert.equal(failed.items[0].latest.id,last.id);assert.equal(failed.items[0].status,'unavailable');
  const malformed=await fetchChannelUpdates([channels[0]],previous,async url=>new URL(url).hostname==='www.googleapis.com'
    ? Response.json({items:[null]}) : new Response(rss([video(21)],channels[0].channelId)),now,'key');
  assert.equal(malformed.items[0].latest.id,last.id);assert.equal(malformed.items[0].status,'unavailable');
  const legacy={...last,publicationStatus:undefined};
  const unverified=await fetchChannelUpdates([channels[0]],{checkedAt,items:[oldItem(legacy)]},mock([video(21)],{apiFailure:true}),now,'key');
  assert.equal(unverified.items[0].latest,null);
  const hidden={...video(20),onlyApi:true};hidden.status.privacyStatus='private';
  const rejected=await fetchChannelUpdates([channels[0]],previous,mock([hidden],{feedFailure:[channels[0].channelId]}),now,'key');
  assert.equal(rejected.items[0].latest,null);assert.deepEqual(rejected.items[0].invalidatedVideoIds,[last.id]);
  assert.equal(mergeChannelUpdates(previous,rejected,now).items[0].latest,null);
  const laterFailure=await fetchChannelUpdates([channels[0]],rejected,mock([],{feedFailure:[channels[0].channelId]}),now+300_000,'key');
  assert.equal(mergeChannelUpdates(previous,laterFailure,now+300_000).items[0].latest,null,'later failures must not resurrect an explicitly rejected video');
  const converted=await fetchChannelUpdates([channels[0]],previous,mock([{...video(20),short:true}]),now,'key');
  assert.equal(converted.items[0].latest,null);assert.equal(mergeChannelUpdates(previous,converted,now).items[0].latest,null);
});

test('batched verification isolates partial API failures and preserves last confirmed data',async()=>{
  const rows=channels.flatMap((channel,i)=>Array.from({length:15},(_,n)=>video(i*15+n,channel)));
  const previous={checkedAt,items:[oldItem(saved(100,channels[3]),channels[3]),oldItem({...saved(101,channels[4]),publicationStatus:undefined},channels[4])]};
  const calls=[];
  const result=await fetchChannelUpdates(channels,previous,mock(rows,{calls,apiFailure:batch=>batch.includes(id(74))}),now,'key');
  assert.equal(calls.filter(u=>u.pathname.endsWith('/videos')).length,2);
  assert.equal(result.items[0].status,'ok');assert.ok(result.items[0].latest);
  assert.equal(result.items[3].status,'unavailable');assert.ok(result.items[3].latest,'a successfully verified candidate in a partial channel remains usable');
  assert.equal(result.items[4].latest,null,'unverified older metadata cannot be restored');
});

test('legacy cache is revalidated immediately, verified results share the existing 30-minute cache, and missing settings never call the API',async()=>{
  const future=video(30);future.snippet.liveBroadcastContent='upcoming';
  const cache=kv(),legacy={checkedAt,items:[oldItem({...saved(30),publicationStatus:undefined})],stale:false};
  await cache.put('youtube-v4:publication-test:channels',JSON.stringify({data:legacy,retryAt:now+CHANNEL_TTL}));
  const config={revision:'publication-test',channels:[channels[0]],official:[],snapshot:{channels:legacy}};
  const calls=[],env={YOUTUBE_CACHE:cache,YOUTUBE_API_KEY:'key'},fetcher=mock([future,video(31)],{calls});
  const handler=createHandler(config,{fetcher,now:()=>now});
  const responses=await Promise.all([handler.fetch(request(),env),handler.fetch(request(),env)]);
  const first=await responses[0].json();
  assert.equal(first.items[0].latest.id,id(31));assert.equal(first.publicationPolicy,'published-v1');
  assert.equal(calls.length,2);
  await createHandler(config,{fetcher,now:()=>now+CHANNEL_TTL-1}).fetch(request(),env);assert.equal(calls.length,2);
  await createHandler(config,{fetcher,now:()=>now+CHANNEL_TTL+1}).fetch(request(),env);assert.equal(calls.length,4);
  for(const missing of [{},{YOUTUBE_API_KEY:'key'},{YOUTUBE_CACHE:kv()}]){
    const result=await (await createHandler(config,{fetcher:()=>{throw Error('must not fetch');},now:()=>now}).fetch(request(),missing)).json();
    assert.equal(result.mode,'snapshot');assert.equal(result.items[0].latest,null);
  }
});

test('build-time and browser views never show legacy unverified or future video cards',()=>{
  const good=saved(40),legacy={...saved(41),publicationStatus:undefined},future={...saved(42),publishedAt:'2026-12-04T00:00:00Z'};
  for(const unsafe of [legacy,future]){
    assert.ok(!latestVideo({channelId:channels[0].channelId,latest:unsafe},now).includes('watch?v='));
    const sorted=sortChannels([channels[0]],[oldItem(unsafe)],now);
    assert.equal(sorted[0].latest,null);assert.equal(sorted[0].feedStatus,'unavailable');
  }
  assert.ok(latestVideo({channelId:channels[0].channelId,latest:good},now).includes('watch?v='+good.id));
});
