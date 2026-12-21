import { RadioCards, Switch } from '@/components/ui/Field'
import { useDisplay, type Density } from '@/store/display'
import { SettingsPage } from './SettingsLayout'
import { ThemeCards } from './ThemeCards'

const DENSITIES: { value: Density; label: string; text: string }[] = [
  { value: 'comfortable', label: 'Comfortable', text: 'More room around everything' },
  { value: 'compact', label: 'Compact', text: 'More on the screen at once' },
]

export function AppearancePage() {
  const { density, narrowSidebar, change } = useDisplay()
  return (
    <SettingsPage title="Appearance" subtitle="Kept in this browser. Your other devices can look different.">
      <div className="space-y-8">
        <ThemeCards />
        <RadioCards label="Density" name="density" value={density} options={DENSITIES} columns="min-[480px]:grid-cols-2" onChange={(value) => change({ density: value })} />
        <div className="card hidden px-5 lg:block">
          <Switch label="Narrow sidebar" description="Show only the icons, with their names when you point at them" checked={narrowSidebar} onChange={(on) => change({ narrowSidebar: on })} />
        </div>
      </div>
    </SettingsPage>
  )
}
