import { Check, Copy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { t } from '@/i18n'
import { Button } from './ui/button'

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (status === 'idle') return
    const timer = setTimeout(() => setStatus('idle'), 1600)
    return () => clearTimeout(timer)
  }, [status])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  const Icon = { idle: Copy, copied: Check, failed: X }[status]
  return (
    <Button size="small" onClick={copy} aria-label={label}>
      <Icon aria-hidden />
      <span aria-live="polite">{{ idle: t('Copy'), copied: t('Copied'), failed: t('Copy blocked') }[status]}</span>
    </Button>
  )
}
