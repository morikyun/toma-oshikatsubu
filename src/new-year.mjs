// A date-limited dressing for the home page. Without JavaScript, or after the
// deadline, the usual hero is shown because every rule hangs on data-season.
export const NEW_YEAR_START = '2027-01-01T00:00:00+09:00';
export const NEW_YEAR_END = '2027-01-08T00:00:00+09:00';
export const newYearIsOver = (now=Date.now()) => now>=Date.parse(NEW_YEAR_END);

const range = n => [...Array(n).keys()];

// Not a module: it must run before the first paint so the hero never flashes.
export function newYearHead(now=Date.now()) {
  if(newYearIsOver(now))return '';
  return `<link rel="stylesheet" href="/assets/new-year.css?v=2027"><script src="/assets/new-year.js?v=2027" data-from="${NEW_YEAR_START}" data-until="${NEW_YEAR_END}"></script>`;
}

export function newYearGreeting(now=Date.now()) {
  if(newYearIsOver(now))return '';
  return `<div class="new-year-greeting">
    <p class="new-year-date">2027年 新春</p>
    <p class="new-year-title">明けまして<br>おめでとうございます</p>
    <p class="new-year-lead">今年も、とおまさんの音楽と。<br>「好き」を分かち合う、うれしい一年に。</p>
    <svg class="new-year-knot" viewBox="0 0 300 44" fill="none" aria-hidden="true">${[0,4,8].map((gap,i)=>`<path class="knot-${i}" d="M0 ${18+gap}H104C128 ${18+gap} 134 ${4+gap/2} 150 ${4+gap/2}S176 ${14+gap/2} 176 22 166 ${40-gap/2} 150 ${40-gap/2} 124 ${30-gap/2} 124 22 134 ${4+gap/2} 150 ${4+gap/2}M150 ${40-gap/2}C166 ${40-gap/2} 172 ${18+gap} 196 ${18+gap}H300"/>`).join('')}</svg>
  </div>`;
}

export function newYearFortune(url,now=Date.now()) {
  if(newYearIsOver(now))return '';
  return `<a class="new-year-fortune" href="${url}" target="_blank" rel="noopener noreferrer"><span class="fortune-slip" aria-hidden="true">♫</span><span><small>新年の運だめしに</small><b>音みくじで、今年の一曲をひく <span aria-hidden="true">↗</span></b></span><span class="sr-only">（外部サイト・新しいタブ）</span></a>`;
}

const blossom = (x,y,size,tone,turn=0) => `<g class="plum-${tone}" transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${range(5).map(i=>`<circle class="plum-petal" cy="-9.5" r="8.6" transform="rotate(${i*72})"/>`).join('')}<circle class="plum-heart" r="3.4"/>${range(5).map(i=>`<path class="plum-stamen" d="M0-4v-5" transform="rotate(${i*72+36})"/>`).join('')}</g>`;
const mist = (x,y,w) => `<path class="new-year-mist" d="M${x} ${y}h${w}a13 13 0 0 1 0 26h-${w*.22}a11 11 0 0 0 0 22h${w*.1}a12 12 0 0 1 0 24h-${w*.62}a12 12 0 0 1 0-24h${w*.06}a11 11 0 0 0 0-22h-${w*.32}a13 13 0 0 1 0-26Z"/>`;

// 2027 is the year of the sheep. Here it listens to the record rising as the first sun.
const sheep = `<g class="new-year-sheep" transform="translate(96 404)">
  <path class="sheep-leg" d="M34 74v25M52 78v23M82 78v23M99 74v25"/>
  <g class="sheep-wool">${[[28,52,20],[42,32,20],[66,24,22],[91,32,20],[106,52,20],[92,68,19],[67,74,20],[42,69,19]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
  <ellipse class="sheep-fill" cx="67" cy="50" rx="45" ry="31"/>
  <path class="sheep-curl" d="M52 52c0-8 11-8 11 0 0 5-7 5-7 1M76 64c0-8 11-8 11 0 0 5-7 5-7 1M78 40c0-7 10-7 10 0 0 5-6 5-6 1"/>
  <path class="sheep-face" d="M6 38c0-14 9-22 20-22s20 8 20 22c0 16-9 31-20 31S6 54 6 38Z"/>
  <g class="sheep-wool"><circle cx="16" cy="18" r="9"/><circle cx="27" cy="13" r="10"/><circle cx="38" cy="18" r="9"/></g><ellipse class="sheep-fill" cx="27" cy="18" rx="14" ry="6"/>
  <path class="sheep-eye" d="M13 41q4-5 8 0M31 41q4-5 8 0"/><path class="sheep-nose" d="M23 54h6l-3 4Z"/>
  <path class="sheep-band" d="M3 36C2 8 14-4 27-4S51 8 50 36"/><rect class="sheep-phone" x="-4" y="29" width="12" height="22" rx="6"/><rect class="sheep-phone" x="44" y="29" width="12" height="22" rx="6"/>
</g>`;

export function newYearArt(now=Date.now()) {
  if(newYearIsOver(now))return '';
  return `<svg class="new-year-art" viewBox="0 0 640 600" fill="none" aria-hidden="true">
    <defs><radialGradient id="new-year-sun"><stop offset=".3" stop-color="#d9503a"/><stop offset="1" stop-color="#b52b22"/></radialGradient></defs>
    <g class="new-year-rays">${range(36).map(i=>`<path d="M345-${i%2?232:226}v-${i%2?26:58}" transform="rotate(${i*10} 345 290) translate(0 290)"/>`).join('')}</g>
    <g class="new-year-sun">
      <circle cx="345" cy="290" r="205" fill="url(#new-year-sun)"/>
      <g class="new-year-grooves">${range(11).map(i=>`<circle cx="345" cy="290" r="${196-i*10}"/>`).join('')}</g>
      <g class="new-year-turn"><path d="M196 149a205 205 0 0 1 283-15L345 290Z"/><path d="M494 431a205 205 0 0 1-270 24l121-165Z"/></g>
      <circle cx="345" cy="290" r="82" fill="#fbf3e1"/><circle class="new-year-label-ring" cx="345" cy="290" r="72"/>
      <text x="345" y="277" text-anchor="middle" class="new-year-label">TOMA</text>
      <text x="345" y="321" text-anchor="middle" class="new-year-label-small">2027</text>
      <circle cx="345" cy="293" r="5" fill="#293146"/>
    </g>
    ${mist(404,392,214)}${mist(36,246,150)}
    <g class="new-year-branch"><path d="M860 20C760 14 700 32 640 42C590 50 560 74 520 72S462 92 436 118M568 64c-8-24-26-34-44-40M500 76c-2 24-12 38-26 50M604 50c-2 26-10 40-20 54"/></g>
    ${blossom(520,24,1.15,'red',8)}${blossom(566,70,1.6,'white',20)}${blossom(498,82,1.3,'red',-14)}${blossom(436,116,1.05,'white',4)}${blossom(470,128,.72,'red',30)}${blossom(584,108,1.05,'red',12)}${blossom(616,40,.9,'white',-6)}
    ${sheep}
    <g class="new-year-petals">${[[500,120],[560,150],[430,140],[590,130],[470,160],[530,100]].map(([x,y],i)=>`<path class="petal-${i}" d="M${x} ${y}c7-9 16-5 15 3s-10 11-15 9-4-7 0-12Z"/>`).join('')}</g>
  </svg>`;
}
