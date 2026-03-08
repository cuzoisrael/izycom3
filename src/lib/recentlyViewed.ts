const RECENTLY_VIEWED_KEY = "izycom_recently_viewed";
const MAX_RECENT = 8;

export interface RecentlyViewedItem {
  id: string;
  viewedAt: number;
}

export function getRecentlyViewed(): RecentlyViewedItem[] {
  try {
    const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(courseId: string) {
  const items = getRecentlyViewed().filter((i) => i.id !== courseId);
  items.unshift({ id: courseId, viewedAt: Date.now() });
  localStorage.setItem(
    RECENTLY_VIEWED_KEY,
    JSON.stringify(items.slice(0, MAX_RECENT))
  );
}
