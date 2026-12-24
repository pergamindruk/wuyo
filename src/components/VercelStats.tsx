"use client";

// "use client": beforeSend to funkcja, więc nie da się jej przekazać z komponentu serwerowego.

import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { isPrivatePath } from "@/lib/private-path";

function withoutPrivate<T extends { url: string }>(event: T): T | null {
    return isPrivatePath(new URL(event.url, "https://wuyo.pl").pathname) ? null : event;
}

/** Statystyki Vercela bez adresów, które są sekretem. */
export function VercelStats() {
    return (
        <>
            <Analytics beforeSend={withoutPrivate} />
            <SpeedInsights beforeSend={withoutPrivate} />
        </>
    );
}
