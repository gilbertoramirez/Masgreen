import { getSession } from "@/lib/auth";
import Link from "next/link";
import { all } from "@/lib/db";
import { currentSession } from "@/lib/cash";
import { productLabel, type Product } from "@/lib/types";
import PosTerminal from "@/components/admin/PosTerminal";

export default async function PosPage() {
  const admin = (await getSession())?.role === "admin";
  const [products, cash] = await Promise.all([
    all<Product>(
      "SELECT * FROM products WHERE active = 1 ORDER BY (SELECT MIN(p2.sort) FROM products p2 WHERE p2.category = products.category), category, sort, name",
    ),
    currentSession(),
  ]);
  return (
    <>
      {!cash && (
        <Link
          href="/admin/caja"
          className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200"
        >
          <span>🔒 La caja está cerrada: no se puede cobrar hasta abrirla con tu fondo.</span>
          <span className="shrink-0 font-semibold underline">Abrir caja ›</span>
        </Link>
      )}
      <PosTerminal
        canManage={admin}
        cashOpen={Boolean(cash)}
        products={products.map((p) => ({
          id: p.id,
          name: productLabel(p),
          icon: p.icon,
          category: p.category,
          size: p.size,
          price: p.price,
          maxQty: p.track_stock ? Math.max(p.stock, 0) : 999,
          barcode: p.barcode,
        }))}
      />
    </>
  );
}
