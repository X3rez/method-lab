import type { ReactNode } from 'react'

interface PageProps {
  children: ReactNode
  /** Beside the content on wide screens, below it on small ones. */
  aside: ReactNode
  asideLabel: string
}

/** Layout of the views that are not the playground. */
export function Page({ children, aside, asideLabel }: PageProps) {
  return (
    <main className="min-w-0 md:col-span-full md:[grid-row:2/-1] lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[minmax(0,1fr)] desk:[grid-column:2/-1] desk:[grid-row:1/-1] desk:grid-cols-[minmax(0,1fr)_22rem]">
      <div id="page" className="relative min-w-0 lg:overflow-y-auto">
        <div className="max-w-5xl space-y-6 p-5 max-md:p-4">{children}</div>
      </div>
      <aside aria-label={asideLabel} className="relative min-w-0 border-t p-5 max-md:p-4 lg:overflow-y-auto lg:border-t-0 lg:border-l">
        {aside}
      </aside>
    </main>
  )
}
