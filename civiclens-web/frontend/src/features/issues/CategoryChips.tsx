import { CATEGORY_LABELS, ISSUE_CATEGORIES } from '@civiclens/shared'
import { Tabs } from '@/components/ui/Layout'
import { CATEGORY_META } from './meta'

const TABS = [
  { value: '', label: 'All' },
  ...ISSUE_CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value], icon: CATEGORY_META[value].icon })),
]
export const CategoryChips = ({ value, onChange }: { value: string; onChange: (category: string) => void }) => (
  <Tabs look="chips" label="Category" tabs={TABS} value={value} onChange={onChange} />
)
