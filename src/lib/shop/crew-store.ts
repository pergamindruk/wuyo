import "server-only";
import { shopDemo } from "@/lib/shop/config";
import { CREW_DAYS, CREW_MAX, crewExpired, type Crew, type CrewEntry } from "@/lib/shop/crew";
import { TOKEN_RE } from "@/lib/shop/order-model";
import { deleteRecords, findRecords, type Stored } from "@/lib/shop/record-store";
import { createAdminClient } from "@/lib/supabase/admin";

export async function removeCrew(crew: Crew): Promise<void> {
    await deleteRecords("ekipa-wpis", { crew: crew.joinToken });
    await deleteRecords("ekipa", { joinToken: crew.joinToken });
}

/** Lista po sekrecie szefa albo ekipy. Przeterminowaną kasuje od razu. */
export async function crewByToken(token: unknown): Promise<{ row: Stored<Crew>; admin: boolean } | null> {
    if (typeof token !== "string" || !TOKEN_RE.test(token)) return null;
    const byAdmin = (await findRecords<Crew>("ekipa", { adminToken: token }))[0];
    const row = byAdmin ?? (await findRecords<Crew>("ekipa", { joinToken: token }))[0];
    if (!row) return null;
    if (crewExpired(row.data, new Date())) {
        await removeCrew(row.data);
        return null;
    }
    return { row, admin: Boolean(byAdmin) };
}

/** Od najstarszego wpisu. */
export async function crewEntries(crew: Crew): Promise<CrewEntry[]> {
    return (await findRecords<CrewEntry>("ekipa-wpis", { crew: crew.joinToken }, CREW_MAX + 1)).map((r) => r.data).reverse();
}

/** Kasuje listy starsze niż CREW_DAYS. Wołane przy zakładaniu nowej listy i z panelu. */
export async function purgeCrews(): Promise<void> {
    if (shopDemo()) return;
    const before = new Date(Date.now() - CREW_DAYS * 86_400_000).toISOString();
    const { data } = await createAdminClient().from("ai_generations").select("input_data").eq("input_data->>kind", "ekipa").lt("created_at", before).limit(50);
    for (const r of data ?? []) await removeCrew(r.input_data as Crew);
}
