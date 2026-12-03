export function liveEnjoymentTitle(title) {
  const normalized=String(title || '').normalize('NFKC');
  return normalized.includes('楽しみ方') && /ライブ|\blive\b/i.test(normalized);
}

// RSS timestamps alone do not prove that a premiere or stream has been published.
export function isPublishedFanVideo(video, now = Date.now(), channelId) {
  return Boolean(video && /^[\w-]{11}$/.test(video.id || '') && video.format === 'video'
    && video.publicationStatus === 'published' && typeof video.title === 'string' && video.title
    && /^UC[\w-]{22}$/.test(video.channelId || '') && (!channelId || video.channelId === channelId)
    && Number.isFinite(Date.parse(video.publishedAt)) && Date.parse(video.publishedAt) <= now);
}
