/** Ported from lib/core/services/workflow_service.dart. */
export const DEPARTMENTS = {
  roads: 'Roads & Highways',
  sanitation: 'Sanitation',
  utilities: 'Utilities',
  safety: 'Public Safety',
  healthcare: 'Health Services',
  education: 'Education',
  environment: 'Environmental Protection',
  water: 'Water Resources',
  welfare: 'Social Welfare',
  general: 'General Administration',
} as const
export type DepartmentCode = keyof typeof DEPARTMENTS
export const DEPARTMENT_CODES = Object.keys(DEPARTMENTS) as DepartmentCode[]

export const PRIORITIES = {
  low: { level: 1, label: 'Low', responseTimeHours: 72 },
  medium: { level: 2, label: 'Medium', responseTimeHours: 48 },
  high: { level: 3, label: 'High', responseTimeHours: 24 },
  critical: { level: 4, label: 'Critical', responseTimeHours: 4 },
} as const
export type Priority = keyof typeof PRIORITIES

interface RoutingRule {
  category: string
  keywords: readonly string[]
  department: DepartmentCode
  priority: Priority
}

const RULES: readonly RoutingRule[] = [
  { category: 'roads', department: 'roads', priority: 'medium', keywords: ['pothole', 'road', 'street', 'highway', 'pavement', 'traffic light', 'bridge'] },
  { category: 'sanitation', department: 'sanitation', priority: 'medium', keywords: ['garbage', 'waste', 'trash', 'refuse', 'dump', 'smell', 'sewage', 'drain', 'gutter'] },
  { category: 'utilities', department: 'utilities', priority: 'high', keywords: ['electricity', 'power', 'water', 'blackout', 'outage', 'pipe', 'meter'] },
  { category: 'safety', department: 'safety', priority: 'critical', keywords: ['crime', 'security', 'theft', 'accident', 'dangerous', 'emergency', 'fire'] },
  { category: 'healthcare', department: 'healthcare', priority: 'high', keywords: ['hospital', 'clinic', 'health', 'medical', 'disease', 'outbreak', 'ambulance'] },
  { category: 'education', department: 'education', priority: 'medium', keywords: ['school', 'education', 'teacher', 'classroom', 'student', 'university'] },
  { category: 'environment', department: 'environment', priority: 'medium', keywords: ['pollution', 'tree', 'green', 'park', 'flooding', 'erosion', 'bush fire'] },
]
const CRITICAL_KEYWORDS = ['emergency', 'danger', 'urgent', 'life threatening', 'fire', 'accident', 'collapse']
const HIGH_KEYWORDS = ['severe', 'serious', 'immediate', 'blocked', 'flooding', 'outbreak']

export function routeIssue(input: { category: string; title: string; description: string }): {
  department: DepartmentCode
  priority: Priority
} {
  const content = `${input.title} ${input.description}`.toLowerCase()
  const categoryRule = RULES.find((r) => r.category === input.category.toLowerCase())
  const keywordRule = RULES.find((r) => r.keywords.some((k) => content.includes(k)))
  const department = (categoryRule ?? keywordRule)?.department ?? 'general'

  const has = (words: readonly string[]) => words.some((w) => content.includes(w))
  const priority: Priority = has(CRITICAL_KEYWORDS)
    ? 'critical'
    : has(HIGH_KEYWORDS)
      ? 'high'
      : (categoryRule?.priority ?? 'medium')
  return { department, priority }
}

export function dueDateFor(priority: Priority, from: Date): Date {
  return new Date(from.getTime() + PRIORITIES[priority].responseTimeHours * 3_600_000)
}
