import { cacheLife, cacheTag } from "next/cache";
import { api } from "@/lib/api";
import type { ApiResponse, PropertyListItem, RoomListItem } from "@/lib/types";

type PublicQuery = Record<string, string | number | boolean | null | undefined>;

// Native Next.js cache for anonymous catalogue reads. Public listings change
// slowly; the backend still enforces visibility, while this keeps repeat views
// from hitting the API on every navigation.
const PUBLIC_CACHE = { stale: 30, revalidate: 60, expire: 300 } as const;
const PUBLIC_TAG = "public-listings";

export async function getPublicRooms(
  query: PublicQuery,
): Promise<ApiResponse<RoomListItem[]>> {
  "use cache";
  cacheLife(PUBLIC_CACHE);
  cacheTag(PUBLIC_TAG);
  return api<RoomListItem[]>("/rooms", { token: null, query });
}

export async function getPublicProperties(
  query: PublicQuery,
): Promise<ApiResponse<PropertyListItem[]>> {
  "use cache";
  cacheLife(PUBLIC_CACHE);
  cacheTag(PUBLIC_TAG);
  return api<PropertyListItem[]>("/properties", { token: null, query });
}

export async function getFeaturedRooms(): Promise<ApiResponse<RoomListItem[]>> {
  "use cache";
  cacheLife(PUBLIC_CACHE);
  cacheTag(PUBLIC_TAG);
  return api<RoomListItem[]>("/rooms", {
    token: null,
    query: {
      limit: 6,
      onlyAvailable: "true",
      sortBy: "createdAt",
      sortOrder: "desc",
    },
  });
}
