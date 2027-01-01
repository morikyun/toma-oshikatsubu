// Runs before the first paint. Dates are absolute, so the theme follows Japan time everywhere.
(() => {
  const {from,until} = document.currentScript.dataset;
  const start = Date.parse(from), end = Date.parse(until), page = document.documentElement;
  let timer;
  const update = () => {
    clearTimeout(timer);
    const now = Date.now();
    if (now >= start && now < end) page.dataset.season = 'new-year';
    else delete page.dataset.season;
    const next = now < start ? start : end;
    if (now < end) timer = setTimeout(update, Math.min(next - now, 24 * 60 * 60 * 1000));
  };
  update();
  // Background tabs and restored pages can miss the deadline.
  addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', update);
})();
