import { RadioCards } from '@/components/ui/Field'
import { useDisplay, type Theme } from '@/store/display'

/** A small picture of the app: sidebar, title and two cards. Its colours do not follow the theme that is switched on. */
const Picture = ({ look }: { look: 'light' | 'dark' }) => (
  <span aria-hidden className={`theme-picture ${look === 'dark' ? 'theme-picture-dark' : 'theme-picture-light'} flex h-full flex-1 gap-1.5 p-2`}>
    <span className="part w-1/4 rounded-sm" />
    <span className="flex flex-1 flex-col gap-1.5">
      <span className="mark h-1.5 w-1/2 rounded-full" />
      <span className="part flex-1 rounded-sm" />
      <span className="part flex-1 rounded-sm" />
    </span>
  </span>
)
const Frame = ({ looks }: { looks: ('light' | 'dark')[] }) => (
  <span className="border-line mb-3 flex h-20 overflow-hidden rounded-control border">
    {looks.map((look) => (
      <Picture key={look} look={look} />
    ))}
  </span>
)

const OPTIONS: { value: Theme; label: string; text: string; looks: ('light' | 'dark')[] }[] = [
  { value: 'system', label: 'System', text: 'Same as this device', looks: ['light', 'dark'] },
  { value: 'light', label: 'Light', text: 'Easy to read outdoors', looks: ['light'] },
  { value: 'dark', label: 'Dark', text: 'Gentle in the evening', looks: ['dark'] },
]

export function ThemeCards() {
  const { theme, change } = useDisplay()
  return (
    <RadioCards
      label="Theme"
      name="theme"
      value={theme}
      columns="min-[480px]:grid-cols-3"
      options={OPTIONS.map(({ looks, ...option }) => ({ ...option, picture: <Frame looks={looks} /> }))}
      onChange={(value) => change({ theme: value })}
    />
  )
}
