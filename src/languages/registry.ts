import type { LanguageDefinition, UpcomingLanguage } from '@/core/types'
import { javascript } from './javascript'

export const languages: (LanguageDefinition | UpcomingLanguage)[] = [
  javascript,
  { id: 'typescript', label: 'TypeScript', status: 'coming-soon' },
  { id: 'python', label: 'Python', status: 'coming-soon' },
  { id: 'java', label: 'Java', status: 'coming-soon' },
]

export const defaultLanguage: LanguageDefinition = javascript
