/**
 * Linki do WhatsApp z gotową wiadomością. Numer ten sam co w pasku kontaktu i stopce.
 * Szablon 1: odzież i druk. Szablon 2: projekt graficzny albo strona WWW.
 * Szablon 3 nie idzie na stronę: Mateusz wysyła go klientowi przed przyjęciem jego odzieży.
 */

export const WHATSAPP_NUMBER = "48725182053";

export const WHATSAPP_ORDER_TEMPLATE =
    "Cześć! Piszę ze strony wuyo.pl w sprawie zamówienia: [odzież / wizytówki / vouchery / naklejki].\n" +
    "Ilość / rozmiar: \n" +
    "Termin: \n" +
    "Mam gotowy plik: [tak / nie, potrzebuję projektu]";

export const WHATSAPP_DESIGN_TEMPLATE =
    "Cześć! Piszę ze strony wuyo.pl. Potrzebuję wyceny: [logo / projekt do druku / grafika do sieci / strona WWW].\n" +
    "Branża i krótko o tym, co trzeba zrobić: \n" +
    "Czy jest już logo lub obecna strona: [tak / nie]";

/** Do skopiowania przez Mateusza przed przyjęciem odzieży klienta. Nie pokazywać na stronie. */
export const WHATSAPP_CLOTHING_CLAUSE_CONFIRM =
    "Cześć! Zanim zacznę, podeślij proszę zdjęcie metki ze składem i miejsca, gdzie ma być nadruk. " +
    "Na materiałach, których nie znam, nie da się w pełni przewidzieć, jak zachowają się pod prasą (przebarwienie, skurcz, słabsza przyczepność). " +
    "Jeśli coś mnie niepokoi, powiem od razu i zaproponuję próbę na zapasowej sztuce. " +
    "Za błąd po mojej stronie odpowiadam, ale za skutki właściwości samej tkaniny, o których uprzedziłem, już nie. " +
    "Jeśli to dla Ciebie jasne, odpisz proszę „OK”.";

export type WhatsappTemplate = "order" | "design";

const TEMPLATES: Record<WhatsappTemplate, string> = {
    order: WHATSAPP_ORDER_TEMPLATE,
    design: WHATSAPP_DESIGN_TEMPLATE,
};

/** Link wa.me z wiadomością. Bez szablonu: sam numer. */
export function whatsappLink(template?: WhatsappTemplate | null, text?: string): string {
    const message = text ?? (template ? TEMPLATES[template] : "");
    const base = `https://wa.me/${WHATSAPP_NUMBER}`;
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
