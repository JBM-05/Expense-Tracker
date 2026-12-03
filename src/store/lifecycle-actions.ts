import { createAction } from "@reduxjs/toolkit";

/** The app came back to the foreground (drives outbox replay and refetches). */
export const appForegrounded = createAction("app/foregrounded");

/** Connectivity changed. `true` means the device reports a usable connection. */
export const connectivityChanged = createAction<boolean>("app/connectivityChanged");
