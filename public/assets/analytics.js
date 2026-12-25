import {createLanguagePreference} from './language-preference.js?v=i18n-zh-20261125';
import {analyticsLanguage,trackAnalyticsLinks} from './analytics-events.js?v=events-20261214';

const preferenceKey = 'toma-analytics-disabled';

export function analyticsPageUrl(href) {
  try { const url = new URL(href); return /^https?:$/.test(url.protocol) ? url.origin + url.pathname : ''; }
  catch { return ''; }
}

export async function setupAnalytics(win, doc, fetcher = win.fetch.bind(win)) {
  const tag = doc.querySelector('script[data-analytics-id]');
  if (!tag || win.__tomaAnalyticsStarted) return;
  win.__tomaAnalyticsStarted = true;
  const {analyticsId:id,analyticsOrigin:origin} = tag.dataset;
  if (!/^G-[A-Z0-9]+$/.test(id) || !/^https:\/\//.test(origin)) return;

  const disableKey = 'ga-disable-' + id;
  let disabled = false;
  let storageAvailable = true;
  try { disabled = win.localStorage.getItem(preferenceKey) === 'true'; }
  catch { storageAvailable = false; disabled = true; }
  const browserOptOut = win.navigator.globalPrivacyControl === true || win.navigator.doNotTrack === '1';
  const controls = doc.querySelector('[data-analytics-settings]');
  const showState = state => {
    if (!controls) return;
    controls.hidden = false;
    controls.querySelectorAll('[data-analytics-state]').forEach(node => {
      node.hidden = node.dataset.analyticsState !== state;
    });
    controls.querySelectorAll('[data-analytics-choice]').forEach(button => {
      button.disabled = !storageAvailable || browserOptOut || (button.dataset.analyticsChoice === 'off' ? disabled : !disabled);
    });
  };
  const stop = () => {
    disabled = true;
    win[disableKey] = true;
    // The cookies we create are scoped to this host and path /.
    for (const name of ['_ga','_ga_' + id.slice(2)]) {
      for (const domain of ['',`; Domain=${win.location.hostname}`]) {
        try { doc.cookie = `${name}=; Max-Age=0; Path=/${domain}; SameSite=Lax; Secure`; } catch {}
      }
    }
  };
  const state = () => showState(!storageAvailable || browserOptOut ? 'unavailable' : disabled ? 'off' : 'default');
  state();
  controls?.querySelectorAll('[data-analytics-choice]').forEach(button => {
    button.addEventListener('click',() => {
      if (button.dataset.analyticsChoice === 'off') {
        stop();
        try { win.localStorage.setItem(preferenceKey,'true'); state(); }
        catch { storageAvailable = false; showState('error'); }
      } else {
        try { win.localStorage.removeItem(preferenceKey); win.location.reload(); }
        catch { storageAvailable = false; showState('error'); }
      }
    });
  });
  win.addEventListener('storage',event => {
    if (event.key !== preferenceKey && event.key !== null) return;
    try {
      if (win.localStorage.getItem(preferenceKey) === 'true') { stop(); state(); }
    } catch { storageAvailable = false; stop(); state(); }
  });
  if (disabled || browserOptOut) { stop(); return; }
  // Never load Google's tag on previews, localhost or a language-redirecting page.
  if (win.location.origin !== origin || doc.body?.dataset.page === '404') { showState('unavailable'); return; }
  let storage;
  try { storage = win.sessionStorage; } catch {}
  const navigation = createLanguagePreference({href:win.location.href,preferences:win.navigator.languages || [],storage});
  if (navigation.initialHref !== win.location.href) return;

  let settings;
  try {
    const response = await fetcher('/api/analytics-settings',{
      cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error('Analytics settings unavailable');
    settings = await response.json();
  } catch { if (disabled) state(); else showState('unavailable'); return; }
  // A choice made while the request was in flight must take effect immediately.
  if (disabled || settings?.enabled !== true) { state(); if (!disabled) showState('unavailable'); return; }

  win.dataLayer = win.dataLayer || [];
  win.gtag = function () { win.dataLayer.push(arguments); };
  win.gtag('consent','default',{
    analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',
  });
  const language=analyticsLanguage(doc.documentElement?.lang || navigation.language);
  const page={
    page_location:analyticsPageUrl(win.location.href),
    page_referrer:analyticsPageUrl(doc.referrer),
    page_title:doc.title,
    site_language:language,
  };
  // The managed tag initializes on 'js' and ignores duplicate config commands.
  // Suppress its automatic view before startup. Only the explicit view below
  // carries the displayed language on this stream.
  win.gtag('set',{
    send_page_view:false,
    allow_google_signals:false,
    allow_ad_personalization_signals:false,
    cookie_domain:win.location.hostname,
    cookie_expires:365 * 24 * 60 * 60,
    cookie_update:false,
    ...page,
  });
  win.gtag('js',new Date());
  win.gtag('event','page_view',{...page,send_to:id});
  let links={};
  try { links=JSON.parse(tag.dataset.analyticsLinks || '{}'); } catch {}
  trackAnalyticsLinks(doc,{
    href:win.location.href,language,links,
    canTrack:()=>!disabled && win[disableKey] !== true,
    send:(name,parameters)=>win.gtag('event',name,{...parameters,send_to:id}),
  });
  const script = doc.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  doc.head.appendChild(script);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  setupAnalytics(window,document).catch(() => {});
}
