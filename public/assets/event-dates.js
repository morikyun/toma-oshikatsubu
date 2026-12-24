const DAY = 24 * 60 * 60 * 1000;
const JST = 9 * 60 * 60 * 1000;

// A date-only event stays visible for its entire calendar day in Japan.
export function eventExpiry(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return NaN;
  const start = Date.parse(date + 'T00:00:00+09:00');
  if (!Number.isFinite(start) || new Date(start + JST).toISOString().slice(0,10) !== date) return NaN;
  return start + DAY;
}

export function eventIsCurrent(date, now = Date.now()) {
  return Number.isFinite(now) && now < eventExpiry(date);
}

// Shared by the schedule parser and both filters. Keep the Japanese codes in order.
export const LIVE_PREFECTURES = '北海道 青森 岩手 宮城 秋田 山形 福島 茨城 栃木 群馬 埼玉 千葉 東京 神奈川 新潟 富山 石川 福井 山梨 長野 岐阜 静岡 愛知 三重 滋賀 京都 大阪 兵庫 奈良 和歌山 鳥取 島根 岡山 広島 山口 徳島 香川 愛媛 高知 福岡 佐賀 長崎 熊本 大分 宮崎 鹿児島 沖縄'.split(' ');

const prefectureRank = new Map(LIVE_PREFECTURES.map((name,index)=>[name,index]));
export function comparePrefectures(a,b) {
  const last=LIVE_PREFECTURES.length;
  return (prefectureRank.get(a)??last)-(prefectureRank.get(b)??last)||a.localeCompare(b,'ja');
}
