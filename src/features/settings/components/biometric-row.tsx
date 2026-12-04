import { ToggleRow } from "@/components/ui/rows";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import { BIOMETRIC_UNLOCK_LABEL } from "../model/labels";
import { biometricUnlockChanged, selectBiometricUnlock } from "../model/settings-slice";

/**
 * Face ID / fingerprint unlock (device-local). Sprint 4 asks the system for
 * biometrics before turning it on; until then the switch only stores the choice.
 */
export function BiometricRow() {
  const dispatch = useAppDispatch();
  const on = useAppSelector(selectBiometricUnlock);
  return <ToggleRow icon="biometric" label={BIOMETRIC_UNLOCK_LABEL} checked={on} onCheckedChange={(next) => dispatch(biometricUnlockChanged(next))} />;
}
