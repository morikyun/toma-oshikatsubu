// No consent banner is shown. Do not load GA in the EEA, UK or Switzerland.
// Unknown locations also remain unmeasured; no location is sent to the browser.
const analyticsExcludedCountries = new Set([
  'AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE',
  'IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE',
  'IS','LI','NO','GB','CH',
]);

export function analyticsSettings(request, productionOrigin) {
  const headers = {
    'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'private, no-store',
    'CDN-Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff',
  };
  if (!['GET','HEAD'].includes(request.method)) {
    return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
  }
  const country = request.cf?.country;
  const enabled = new URL(request.url).origin === productionOrigin
    && typeof country === 'string' && /^[A-Z]{2}$/.test(country) && country !== 'XX'
    && request.cf?.isEUCountry !== '1' && request.cf?.isEUCountry !== true
    && !analyticsExcludedCountries.has(country);
  return new Response(request.method === 'HEAD' ? null : JSON.stringify({enabled}),{headers});
}
