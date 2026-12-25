"use client";

// "use client": pola formularza i wysyłka pliku prosto do prywatnego bucketu.

import { OrderFileUpload, type UploadedFile } from "@/components/print/OrderFileUpload";
import { BRIEF_SERVICES, isBriefService, type BriefService } from "@/data/brief-services";

export interface OrderFields {
    service?: BriefService;
    quantity?: string;
    deadline?: string;
    phone?: string;
    files: UploadedFile[];
}

interface Props {
    value: OrderFields;
    onChange: (patch: Partial<OrderFields>) => void;
    onBusyChange: (busy: boolean) => void;
    phoneError?: string;
}

/** Usługa, nakład, termin, telefon i plik. Tylko w formularzu na /kontakt. */
export function BriefOrderFields({ value, onChange, onBusyChange, phoneError }: Props) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                    <label htmlFor="brief-service" className="brief-label">Usługa</label>
                    <select
                        id="brief-service"
                        className="brief-input w-full bg-navy"
                        value={value.service ?? ""}
                        onChange={(e) => onChange({ service: isBriefService(e.target.value) ? e.target.value : undefined })}
                    >
                        <option value="">Wybierz, jeśli wiesz</option>
                        {Object.entries(BRIEF_SERVICES).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="brief-quantity" className="brief-label">Nakład albo zakres</label>
                    <input id="brief-quantity" maxLength={100} className="brief-input w-full" placeholder="np. 100 sztuk, 5 podstron" value={value.quantity ?? ""} onChange={(e) => onChange({ quantity: e.target.value })} />
                </div>
                <div>
                    <label htmlFor="brief-deadline" className="brief-label">Na kiedy</label>
                    <input id="brief-deadline" maxLength={100} className="brief-input w-full" placeholder="np. do 20 stycznia" value={value.deadline ?? ""} onChange={(e) => onChange({ deadline: e.target.value })} />
                </div>
                <div>
                    <label htmlFor="brief-phone" className="brief-label">Telefon (nieobowiązkowy)</label>
                    <input
                        id="brief-phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={20}
                        className={`brief-input w-full ${phoneError ? "border-red-500/60" : ""}`}
                        placeholder="np. 600 100 200"
                        value={value.phone ?? ""}
                        onChange={(e) => onChange({ phone: e.target.value })}
                        aria-invalid={phoneError ? true : undefined}
                        aria-describedby={phoneError ? "error-phone" : undefined}
                    />
                    {phoneError && <p id="error-phone" className="text-red-400 text-xs mt-1" role="alert">{phoneError}</p>}
                </div>
            </div>
            <OrderFileUpload
                id="brief-files"
                files={value.files}
                onChange={(files) => onChange({ files })}
                onBusyChange={onBusyChange}
                required={false}
                label="Plik, logo albo zdjęcie wzoru"
                note="(nieobowiązkowo)"
            />
        </div>
    );
}
