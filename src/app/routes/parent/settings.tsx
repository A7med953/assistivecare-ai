import { useT } from '@/lib/i18n'
import { SettingsPage } from '@/features/users/components/settings-page'

export default function ParentSettings() {
  return <SettingsPage toggles={useT().settings.parentToggles} />
}
