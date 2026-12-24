import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LayoutGrid } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/lab/ui/PageHeader'
import { LAB_TOOLS } from '@/lib/lab/nav'

export default async function ToolsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/lab/login')

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-8">
            <PageHeader icon={LayoutGrid} title="Pozostałe narzędzia" subtitle="Rzeczy, z których korzystasz rzadziej. Działają tak samo jak wcześniej." />
            {LAB_TOOLS.map((group) => (
                <section key={group.label}>
                    <h2 className="mb-3 text-sm font-bold text-zinc-400">{group.label}</h2>
                    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {group.items.map(({ href, label, hint, icon: Icon }) => (
                            <li key={href}>
                                <Link href={href} className="lab-card flex h-full items-center gap-4 p-4">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/[0.06] text-yellow-400"><Icon size={20} strokeWidth={1.8} aria-hidden /></span>
                                    <span className="min-w-0">
                                        <span className="block font-semibold text-white">{label}</span>
                                        <span className="block text-xs text-zinc-400">{hint}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    )
}
