import { ReportsScreen } from "@/features/reports/screens/reports-screen";
import { QuickSettings } from "@/features/settings/components/quick-settings";

export default function ReportsRoute() {
  return <ReportsScreen settings={<QuickSettings />} />;
}
