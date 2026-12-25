import { turnaroundLines, type TurnaroundId } from "@/data/turnaround";

/** Typowe terminy usługi. Nic nie renderuje, dopóki właściciel nie poda dni w src/data/turnaround.ts. */
export function TurnaroundNote({ ids, className = "" }: { ids: readonly TurnaroundId[]; className?: string }) {
    const lines = turnaroundLines(ids);
    if (lines.length === 0) return null;
    return (
        <ul className={`space-y-1 text-sm text-white/70 ${className}`}>
            {lines.map((l) => <li key={l}>{l}</li>)}
        </ul>
    );
}
