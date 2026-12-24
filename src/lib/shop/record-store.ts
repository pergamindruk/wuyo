import "server-only";
import { randomUUID } from "node:crypto";
import { shopDemo } from "@/lib/shop/config";
import { createAdminClient } from "@/lib/supabase/admin";

// Wpisy sklepu leżą w istniejącej tabeli ai_generations (jak płatności), rozróżnia je input_data.kind.
// W trybie podglądu na komputerze zastępuje ją pamięć serwera: baza produkcyjna zostaje nietknięta.

type Data = { kind: string } & Record<string, unknown>;
export type Stored<T> = { id: string; data: T };

const memory = ((globalThis as { __shopDemo?: Map<string, Data> }).__shopDemo ??= new Map<string, Data>());
const TABLE = "ai_generations";

function demoFind(kind: string, where: Record<string, string>): Stored<Data>[] {
    return [...memory].filter(([, d]) => d.kind === kind && Object.entries(where).every(([k, v]) => String(d[k]) === v)).map(([id, data]) => ({ id, data }));
}

export async function insertRecord(data: Data): Promise<string> {
    if (shopDemo()) {
        const id = randomUUID();
        memory.set(id, structuredClone(data));
        return id;
    }
    const { data: row, error } = await createAdminClient().from(TABLE).insert({ type: "quote", input_data: data, output: "" }).select("id").single();
    if (error || !row) throw new Error(`Zapis ${data.kind} nie wyszedł: ${error?.message ?? "brak wiersza"}`);
    return row.id as string;
}

/** Najnowsze pierwsze. `where` porównuje pola input_data jako tekst. */
export async function findRecords<T>(kind: string, where: Record<string, string>, limit = 1): Promise<Stored<T>[]> {
    if (shopDemo()) return structuredClone(demoFind(kind, where).reverse().slice(0, limit)) as Stored<unknown>[] as Stored<T>[];
    let q = createAdminClient().from(TABLE).select("id, input_data").eq("input_data->>kind", kind);
    for (const [k, v] of Object.entries(where)) q = q.eq(`input_data->>${k}`, v);
    const { data, error } = await q.order("created_at", { ascending: false }).limit(limit);
    if (error) throw new Error(`Odczyt ${kind} nie wyszedł: ${error.message}`);
    return (data ?? []).map((r) => ({ id: r.id as string, data: r.input_data as T }));
}

/** Zapis tylko wtedy, gdy nikt nie zmienił wpisu od odczytu. false = trzeba wczytać jeszcze raz. */
export async function replaceRecord(id: string, rev: number, data: Data): Promise<boolean> {
    const next = { ...data, rev: rev + 1 };
    if (shopDemo()) {
        if (memory.get(id)?.rev !== rev) return false;
        memory.set(id, structuredClone(next));
        return true;
    }
    const { data: rows, error } = await createAdminClient().from(TABLE).update({ input_data: next }).eq("id", id).eq("input_data->>rev", String(rev)).select("id");
    if (error) throw new Error(`Zmiana ${data.kind} nie wyszła: ${error.message}`);
    return (rows ?? []).length === 1;
}

export async function deleteRecords(kind: string, where: Record<string, string>): Promise<void> {
    if (Object.keys(where).length === 0) throw new Error("Kasowanie bez warunku jest zablokowane.");
    if (shopDemo()) {
        for (const r of demoFind(kind, where)) memory.delete(r.id);
        return;
    }
    let q = createAdminClient().from(TABLE).delete().eq("input_data->>kind", kind);
    for (const [k, v] of Object.entries(where)) q = q.eq(`input_data->>${k}`, v);
    const { error } = await q;
    if (error) throw new Error(`Kasowanie ${kind} nie wyszło: ${error.message}`);
}
