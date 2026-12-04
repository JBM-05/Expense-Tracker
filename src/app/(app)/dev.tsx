import { Redirect } from "expo-router";

import { DevScreen } from "@/features/settings/screens/dev-screen";

export default function DevRoute() {
  // Development builds only; a release build that reaches this URL goes home.
  if (!__DEV__) return <Redirect href="/" />;
  return <DevScreen />;
}
