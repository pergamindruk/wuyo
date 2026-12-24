import Image from "next/image";
import Link from "next/link";
import { SHOP_HOME } from "@/lib/shop/config";
import { btnPrimary, h1 } from "@/components/shop/styles";

export function EmptyCart() {
    return (
        <div className="mx-auto max-w-md py-14 text-center">
            <Image src="/sklep/prezent.webp" alt="" width={200} height={200} className="mx-auto" />
            <h1 className={`${h1} mt-4`}>Koszyk jest pusty</h1>
            <p className="mt-3">Wybierz bluzę, koszulkę albo druk i wgraj swój wzór.</p>
            <Link href={SHOP_HOME} className={`${btnPrimary} mt-6`}>Przejdź do sklepu</Link>
        </div>
    );
}

/** Na czas wczytania koszyka z przeglądarki, żeby nie mignęło „koszyk jest pusty”. */
export function CartLoading() {
    return <p className="py-24 text-center text-shop-mute" role="status">Wczytuję koszyk…</p>;
}
