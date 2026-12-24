import { describe, expect, it } from 'vitest'
import { parseRegister, registerCovers } from '@/lib/lab/sales/register'
import { incomeByMonth } from '@/lib/lab/sales/stats'
import { getMonthGoal } from '@/lib/lab/today/queries'
import { warsawIsoDate } from '@/lib/lab/today/format'

const raw = {
    wiersze: [{ data: '2026-12-15', grosze: 44_000, faktura: true }, { data: '2026-12-19', grosze: 9_900, faktura: false }, { data: 'x', grosze: 1 }],
    braki: 1, zmieniono: '2026-12-23T02:49:00+01:00',
}

/** Minimalny klient bazy: każde zapytanie oddaje dane swojej tabeli. */
function db(tables: Record<string, unknown>) {
    const from = (t: string) => {
        const res = Promise.resolve({ data: tables[t] ?? null })
        const q: Record<string, unknown> = { then: res.then.bind(res), maybeSingle: () => res }
        for (const m of ['select', 'eq', 'gte', 'lt']) q[m] = () => q
        return q
    }
    return { from } as unknown as Parameters<typeof getMonthGoal>[0]
}

describe('arkusz ewidencji sprzedaży', () => {
    it('odrzuca zepsute wiersze i brak danych', () => {
        expect(parseRegister(raw)?.rows).toHaveLength(2)
        expect(parseRegister(null)).toBeNull()
        expect(parseRegister({})).toBeNull()
    })

    it('zastępuje wpłaty z bazy od miesiąca pierwszego wpisu', () => {
        const register = parseRegister(raw)!
        expect(registerCovers(register, '2026-11')).toBe(false)
        expect(registerCovers(register, '2027-01')).toBe(true)
        const m = incomeByMonth({
            payments: [{ job_id: null, amount_grosze: 5_000, paid_at: '2026-11-10' }, { job_id: null, amount_grosze: 9_900, paid_at: '2026-12-19' }],
            finances: [], register,
        }, ['2026-11', '2026-12', '2027-01'])
        expect([...m.values()]).toEqual([5_000, 53_900, 0])
    })

    it('cel liczy z arkusza, a bez arkusza z wpłat', async () => {
        const today = warsawIsoDate()
        const base = { payments: [{ amount_grosze: 7_000, finance_id: null, paid_at: today }], finances: [], jobs: [] }
        const fromDb = await getMonthGoal(db(base))
        expect([fromDb.earnedGrosze, fromDb.register]).toEqual([7_000, null])
        const g = await getMonthGoal(db({ ...base, centrum_snapshot: { data: { wiersze: [{ data: today, grosze: 12_345 }], braki: 0, zmieniono: '' } } }))
        expect(g.earnedGrosze).toBe(12_345)
        expect(g.cumulative?.at(-1)).toBe(12_345)
    })
})
