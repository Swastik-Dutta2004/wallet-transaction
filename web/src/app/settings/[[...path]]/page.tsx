import { redirect } from "next/navigation";

/**
 * Better Auth UI links account settings to `/settings/...` by default. The
 * wallet keeps its settings inside the authenticated dashboard, so send those
 * links there instead of returning a 404.
 */
export default function LegacySettingsRedirect() {
  redirect("/dashboard/settings");
}
