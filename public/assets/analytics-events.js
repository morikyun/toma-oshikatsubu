const languages = new Set(['ja','en','zh-Hans','zh-Hant']);
export const analyticsLanguage = value => languages.has(value) ? value : 'en';
const urlKey = url => url.origin + url.pathname.replace(/\/$/,'');
const sameDestination = (url, expected) => {
  try { return urlKey(url) === urlKey(new URL(expected)); } catch { return false; }
};
const youtubeHost = host => ['www.youtube.com','youtube.com','youtu.be'].includes(host);

export function analyticsLinkPosition(link) {
  for (const [selector,position] of [
    ['.site-header','header'],['.footer','footer'],
    ['.hero, .relay-hero, .tomochan-hero, .page-intro','hero'],
    ['.channel-card','fan_card'],['[data-random-channels]','home_fans'],
    ['.video-card, .official-latest-card, .relay-digest-video','video_card'],
    ['.live-events-section','live_schedule'],
    ['.membership-panel, .join-band, .join-section','join_section'],
    ['.term-card','glossary'],['.blog-card, .community-blog','blog_card'],
    ['.relay-page','relay_content'],
  ]) if (link.closest(selector)) return position;
  return 'content';
}

// Only categorical, public metadata is sent. Never collect link text, form
// fields, search inputs, query strings, fragments or arbitrary DOM attributes.
export function analyticsLinkEvent(link, {href,language,links={}}) {
  let url, current;
  try { current=new URL(href); url=new URL(link.getAttribute('href'),current); }
  catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || link.hasAttribute('download')) return null;
  const fan = link.closest('[data-analytics-fan-channel]')?.dataset.analyticsFanChannel;
  let category;
  if (url.origin === current.origin) {
    // In-page navigation is not a new visit to a destination.
    if (url.pathname === current.pathname) return null;
    category=fan?'fan_profile':'site_page';
  } else if (sameDestination(url,links.membership)) category='membership_form';
  else if (link.dataset.analyticsCategory === 'ticket') category='ticket';
  else if (sameDestination(url,links.fanclub)) category='tomabox';
  else if (youtubeHost(url.hostname)) {
    const official = link.closest('[data-official-video], [data-official-latest], [data-youtube-schedule], [data-latest-digest-link]')
      || link.dataset.analyticsCategory === 'official_youtube'
      || (Array.isArray(links.officialYoutube) && links.officialYoutube.some(value=>sameDestination(url,value)));
    category=fan?'fan_youtube':official?'official_youtube':'youtube';
  } else if (url.hostname === 'pienipisara2.thebase.in') category='official_shop';
  else if (url.hostname === 'source-toma.earth') category='official_site';
  else if (url.hostname === 'ameblo.jp') category='blog';
  else if (['www.facebook.com','facebook.com'].includes(url.hostname) && url.pathname.startsWith('/groups/')) category='community_facebook';
  else if (sameDestination(url,links.otoMikuji)) category='oto_mikuji';
  else category='external_link';

  const parameters={link_category:category,link_position:analyticsLinkPosition(link),site_language:analyticsLanguage(language)};
  if (fan && ['fan_youtube','fan_profile'].includes(category)) parameters.fan_channel=fan.slice(0,100);
  return {
    name:category==='membership_form'?'membership_form_click':category==='ticket'?'ticket_link_click':'site_link_click',
    parameters,
  };
}

export function trackAnalyticsLinks(doc, {href,language,links,canTrack,send}) {
  const handle = event => {
    if (event.isTrusted === false || event.defaultPrevented) return;
    if (event.type === 'click' && event.button !== 0) return;
    if (event.type === 'auxclick' && event.button !== 1) return;
    if (!canTrack()) return;
    const target=event.target?.nodeType===3?event.target.parentElement:event.target;
    const link=target?.closest?.('a[href]');
    if (!link || link.closest('[hidden]')) return;
    const detail=analyticsLinkEvent(link,{href,language,links});
    if (detail) {
      // Do not delay navigation or send both a generic and a key event.
      try { send(detail.name,detail.parameters); } catch {}
    }
  };
  doc.addEventListener('click',handle);
  doc.addEventListener('auxclick',handle);
}
