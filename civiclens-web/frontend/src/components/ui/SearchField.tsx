import { Search } from 'lucide-react'
import { useDebouncedInput } from '@/hooks/useDebounced'
import { control } from './Field'

export function SearchField({ label, placeholder, value, onSearch }: { label: string; placeholder: string; value: string; onSearch: (value: string) => void }) {
  const [text, setText] = useDebouncedInput(value, onSearch)
  return (
    <div className="relative min-w-0 flex-1">
      <input type="search" aria-label={label} placeholder={placeholder} maxLength={100} value={text} onChange={(e) => setText(e.target.value)} className={control(false, true)} />
      <Search className="text-muted pointer-events-none absolute top-3.25 left-3.5 size-4.5" aria-hidden />
    </div>
  )
}
