import { z } from "zod";

/** Default expense categories shared by the app and the API. */
export const CATEGORIES = ["food", "transport", "books", "fun", "bills", "other"] as const;

export const CategorySchema = z.enum(CATEGORIES);
export type Category = z.infer<typeof CategorySchema>;
