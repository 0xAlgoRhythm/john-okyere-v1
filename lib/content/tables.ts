import type { CollectionKey } from "@/lib/content/collections";
import {
  awards,
  experiences,
  highlights,
  research,
  works,
  writings,
} from "@/lib/db/schema";

export const tables = {
  writings,
  works,
  research,
  experiences,
  awards,
  highlights,
} satisfies Record<CollectionKey, unknown>;

export type ContentTable = (typeof tables)[CollectionKey];
