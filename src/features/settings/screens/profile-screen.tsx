import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { selectCurrentUser, signedOut } from "@/features/auth/model/auth-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

/** Flow E1. Budget sheet, CSV export, privacy policy and account deletion arrive later. */
export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const { spacing } = useTheme();

  return (
    <Screen>
      <View style={{ gap: spacing.xs }}>
        <Text variant="headline">{user?.name ?? "Signed in"}</Text>
        {user ? <Text color="textMuted">{user.email}</Text> : null}
      </View>
      <Button title="Log out" variant="secondary" onPress={() => dispatch(signedOut())} />
    </Screen>
  );
}
