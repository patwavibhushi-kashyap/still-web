export interface UnsplashPhoto {
  url: string;
  credit: string;
}

export async function searchUnsplash(query: string): Promise<UnsplashPhoto | null> {
  const key = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY;
  if (!key || !query.trim()) return null;

  const params = new URLSearchParams({
    query,
    per_page: '1',
    orientation: 'landscape',
    content_filter: 'high',
    client_id: key,
  });

  try {
    const res = await fetch(`https://api.unsplash.com/search/photos?${params}`);
    if (!res.ok) {
      console.warn(`[unsplash] ${res.status} for "${query}"${res.status === 429 ? ' — rate limited' : ''}`);
      return null;
    }
    const data = await res.json() as {
      results?: Array<{
        urls: { regular: string };
        user: { name: string };
      }>;
    };
    const photo = data.results?.[0];
    if (!photo) return null;
    return {
      url: photo.urls.regular,
      credit: `Photo by ${photo.user.name} on Unsplash`,
    };
  } catch {
    return null;
  }
}
