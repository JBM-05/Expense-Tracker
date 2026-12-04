import type { IconName } from "@/components/ui/icons";
import { CATEGORIES, type Category } from "@/contracts/categories";

/** Display name and icon per category. The text label always carries the meaning; colour is extra. */
export const CATEGORY_META: Record<Category, { label: string; icon: IconName }> = {
  food: { label: "Food", icon: "utensils" },
  transport: { label: "Transport", icon: "bus" },
  books: { label: "Books", icon: "book" },
  fun: { label: "Fun", icon: "ticket" },
  bills: { label: "Bills", icon: "bills" },
  other: { label: "Other", icon: "other" },
};

export { CATEGORIES };
export type { Category };
