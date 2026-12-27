import {
  ArrowDownWideNarrow, ArrowRightLeft, BadgeCheck, Calculator, CircleDot, Funnel, Lock, Merge, PencilLine, Repeat,
  Replace, Scale, Scissors, Search, Shapes, Shuffle, Sigma, Tag, Type, type LucideIcon,
} from 'lucide-react'

/** One distinct icon per category, for the collapsed method list. */
export const categoryIcons: Record<string, LucideIcon> = {
  Aggregation: Sigma, Calculation: Calculator, Combination: Merge, Comparison: Scale, Conversion: ArrowRightLeft,
  Extraction: Scissors, Filtering: Funnel, Formatting: Type, Iteration: Repeat, Modification: PencilLine,
  Ordering: ArrowDownWideNarrow, Property: Tag, Protection: Lock, Replacement: Replace, Rounding: CircleDot,
  Searching: Search, Transformation: Shuffle, Validation: BadgeCheck,
}

export const fallbackIcon = Shapes
