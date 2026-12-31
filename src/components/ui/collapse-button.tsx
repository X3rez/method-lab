import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { cn } from '@/lib/cn'
import { t } from '@/i18n'
import { Hint } from './hint'

interface CollapseButtonProps {
  subject: 'sidebar' | 'method list'
  controls: string
  collapsed: boolean
  onToggle: () => void
  className?: string
}

export function CollapseButton({ subject, controls, collapsed, onToggle, className }: CollapseButtonProps) {
  const label = subject === 'sidebar'
    ? collapsed ? t('Expand sidebar') : t('Collapse sidebar')
    : collapsed ? t('Expand method list') : t('Collapse method list')
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose
  return (
    <Hint label={label}>
      <button
        type="button" aria-label={label} aria-expanded={!collapsed} aria-controls={controls} onClick={onToggle}
        className={cn('flex size-8 shrink-0 items-center justify-center rounded-sm text-muted transition-colors hover:bg-hover hover:text-ink pointer-coarse:size-10', className)}
      >
        <Icon aria-hidden className="size-4" />
      </button>
    </Hint>
  )
}
