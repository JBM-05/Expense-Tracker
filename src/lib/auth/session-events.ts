import { createAction } from "@reduxjs/toolkit";

/**
 * Dispatched by the API layer when the refresh token is rejected. Defined here,
 * below the features, so the API layer never imports a feature slice.
 */
export const sessionExpired = createAction("session/expired");
