import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isHoneypotTripped } from "@/lib/sanitize";
import { bad, readBody } from "@/lib/shop/api";
import { CREW_MAX, parseCrew, parseEntry, type Crew, type CrewEntry } from "@/lib/shop/crew";
import { crewByToken, crewEntries, purgeCrews, removeCrew } from "@/lib/shop/crew-store";
import { deleteRecords, insertRecord, replaceRecord } from "@/lib/shop/record-store";

/** Nowa lista dla ekipy. Zwraca dwa sekrety: do zarządzania i do rozesłania. */
export async function POST(req: NextRequest) {
    const body = await readBody(req, "shop-crew", 5);
    if (body instanceof NextResponse) return body;
    if (isHoneypotTripped(body.hp)) return bad("Nie udało się założyć listy.");
    const parsed = parseCrew(body);
    if ("error" in parsed) return bad(parsed.error);
    const crew: Crew = { kind: "ekipa", rev: 0, adminToken: randomUUID(), joinToken: randomUUID(), closed: false, createdAt: new Date().toISOString(), ...parsed };
    await insertRecord(crew);
    await purgeCrews().catch((error) => console.error("Ekipa: sprzątanie starych list nie wyszło:", error));
    return NextResponse.json({ adminToken: crew.adminToken });
}

/** Dopisanie się do listy. Limit prób wyższy, bo cała ekipa bywa na jednym Wi-Fi. */
export async function PUT(req: NextRequest) {
    const body = await readBody(req, "shop-crew-join", 40);
    if (body instanceof NextResponse) return body;
    if (isHoneypotTripped(body.hp)) return NextResponse.json({ success: true });
    const found = await crewByToken(body.token);
    if (!found) return bad("Ta lista już nie istnieje.", 404);
    const crew = found.row.data;
    if (crew.closed) return bad("Lista jest już zamknięta. Napisz do osoby, która ją prowadzi.", 409);
    const parsed = parseEntry(crew, body);
    if ("error" in parsed) return bad(parsed.error);
    if ((await crewEntries(crew)).length >= CREW_MAX) return bad(`Na liście jest już ${CREW_MAX} osób, więcej się nie zmieści.`, 409);
    const entry: CrewEntry = { kind: "ekipa-wpis", entryId: randomUUID(), crew: crew.joinToken, at: new Date().toISOString(), ...parsed };
    await insertRecord(entry);
    return NextResponse.json({ success: true });
}

/** Szef: usunięcie wpisu, zamknięcie, otwarcie albo skasowanie listy. */
export async function PATCH(req: NextRequest) {
    const body = await readBody(req, "shop-crew-admin", 60);
    if (body instanceof NextResponse) return body;
    const found = await crewByToken(body.token);
    if (!found?.admin) return bad("Ta lista już nie istnieje.", 404);
    const { row } = found;
    if (body.action === "remove" && typeof body.entryId === "string") {
        await deleteRecords("ekipa-wpis", { crew: row.data.joinToken, entryId: body.entryId });
    } else if (body.action === "close" || body.action === "open") {
        if (!(await replaceRecord(row.id, row.data.rev, { ...row.data, closed: body.action === "close" }))) return bad("Lista właśnie się zmieniła. Odśwież stronę.", 409);
    } else if (body.action === "delete") {
        await removeCrew(row.data);
    } else {
        return bad("Nie znam tej czynności.");
    }
    return NextResponse.json({ success: true });
}
