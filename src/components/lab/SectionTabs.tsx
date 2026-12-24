'use client'

// "use client": aktywna zakładka zależy od bieżącego adresu (usePathname), a layout nie renderuje się przy zmianie strony.

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { TOOLS_PAGE, activeSection, sectionTabs } from '@/lib/lab/nav'

export function SectionTabs() {
    const pathname = usePathname()
    const { tabs, active } = sectionTabs(pathname)

    if (tabs.length === 0) {
        if (pathname === TOOLS_PAGE.href || activeSection(pathname) !== TOOLS_PAGE) return null
        return (
            <Link href={TOOLS_PAGE.href} className="mb-5 inline-flex min-h-11 items-center text-sm font-medium text-zinc-400 transition hover:text-yellow-400 print:hidden">
                ← {TOOLS_PAGE.label}
            </Link>
        )
    }

    return (
        <nav aria-label="Zakładki" className="mb-6 flex gap-2 overflow-x-auto print:hidden" style={{ scrollbarWidth: 'none' }}>
            {tabs.map(({ href, label, icon: Icon }) => (
                <Link
                    key={href}
                    href={href}
                    aria-current={href === active ? 'page' : undefined}
                    className={`flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm transition ${
                        href === active ? 'bg-yellow-400 font-bold text-zinc-950' : 'bg-white/[0.05] font-medium text-zinc-300 hover:bg-white/[0.1] hover:text-white'
                    }`}
                >
                    <Icon size={16} strokeWidth={1.9} aria-hidden /> {label}
                </Link>
            ))}
        </nav>
    )
}
