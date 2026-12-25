export function makeMovieRecord(tmdbData, subtitleLinks, downloadLinks, isPublished) {
  return {
    tmdb_id: Number(tmdbData.id),
    title: tmdbData.title || tmdbData.name || 'Untitled',
    original_title: tmdbData.original_title || tmdbData.original_name || '',
    overview: tmdbData.overview || '',
    poster_path: tmdbData.poster_path || null,
    backdrop_path: tmdbData.backdrop_path || null,
    release_date: tmdbData.release_date || tmdbData.first_air_date || null,
    vote_average: Number(tmdbData.vote_average || 0),
    runtime: Number(tmdbData.runtime || 0),
    genres: Array.isArray(tmdbData.genres) ? tmdbData.genres : [],
    original_language: tmdbData.original_language || '',
    tagline: tmdbData.tagline || '',
    subtitle_links: subtitleLinks,
    download_links: downloadLinks,
    tmdb_data: tmdbData,
    is_published: Boolean(isPublished),
    updated_at: new Date().toISOString()
  };
}

export function validateLinks(value, fieldName) {
  if (!Array.isArray(value)) return { error: `${fieldName} must be a list.` };
  if (value.length > 20) return { error: `You can add up to 20 ${fieldName.toLowerCase()}.` };

  const clean = [];
  for (const item of value) {
    const label = String(item?.label || '').trim().slice(0, 80);
    const url = String(item?.url || '').trim();
    if (!url) continue;
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return { error: `One of the ${fieldName.toLowerCase()} has an invalid URL.` };
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { error: `Only HTTP and HTTPS links are allowed.` };
    }
    clean.push({
      label: label || (fieldName === 'Subtitle links' ? 'Subtitle download' : 'Movie download'),
      url: parsed.toString(),
      language: String(item?.language || '').trim().slice(0, 40),
      quality: String(item?.quality || '').trim().slice(0, 40),
      note: String(item?.note || '').trim().slice(0, 120)
    });
  }
  return { data: clean };
}
