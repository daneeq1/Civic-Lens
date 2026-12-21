import type { Preferences } from '@civiclens/shared'
import { usePreferences } from '@/features/profile/api'
import { toast } from '@/store/toasts'

/** Switches and menus are saved at once, and say so. */
export function useSavePreference() {
  const save = usePreferences()
  return (changes: Partial<Preferences>) => save.mutate(changes, { onSuccess: () => toast.success('Saved') })
}
