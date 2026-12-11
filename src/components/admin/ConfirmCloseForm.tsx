"use client";

import { useRef, useState } from "react";
import { money } from "@/lib/format";

/**
 * Formulario de cierre de caja con un paso de confirmación: antes de cerrar muestra
 * lo contado para revisarlo y, si hace falta, volver a corregir el conteo.
 */
export default function ConfirmCloseForm({
  action,
  expected,
  children,
}: {
  action: (formData: FormData) => void | Promise<void>;
  /** solo para el administrador: lo que debería haber (centavos) */
  expected?: number;
  children: React.ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const confirmed = useRef(false);
  const [review, setReview] = useState<{ counted: number; breakdown: string; note: string } | null>(null);
  const [error, setError] = useState("");

  return (
    <form
      ref={formRef}
      action={action}
      className="card space-y-3 text-sm"
      onSubmit={(e) => {
        if (confirmed.current) return; // segundo paso: ya revisado, se envía
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const raw = String(fd.get("counted") ?? "");
        if (raw === "") {
          setError("Escribe cuánto efectivo contaste (billetes y monedas o el total).");
          return;
        }
        setError("");
        setReview({ counted: Math.round(Number(raw) * 100), breakdown: String(fd.get("breakdown") ?? ""), note: String(fd.get("note") ?? "") });
      }}
    >
      {/* Mientras se revisa, el conteo sigue en la página (oculto) para poder corregirlo */}
      <div className={review ? "hidden" : "space-y-3"}>
        {children}
        {error && <p className="rounded-lg bg-red-50 p-2 text-red-700">{error}</p>}
        <button className="btn-primary w-full py-3">Revisar y cerrar caja</button>
      </div>

      {review && (
        <div className="space-y-3">
          <h2 className="font-semibold">¿Está bien el conteo?</h2>
          <div className="rounded-xl bg-cafe-50 p-3">
            <p className="text-cafe-600">Efectivo contado</p>
            <p className="text-3xl font-bold tabular-nums">{money(review.counted)}</p>
            {review.breakdown && <p className="mt-1 text-xs text-cafe-600">{review.breakdown}</p>}
            {review.note && <p className="mt-1 text-xs text-cafe-600">Nota: {review.note}</p>}
          </div>
          {expected != null && (
            <p
              className={`rounded-lg p-2 text-center font-semibold ${
                review.counted === expected
                  ? "bg-green-50 text-green-800"
                  : review.counted > expected
                    ? "bg-amber-50 text-amber-800"
                    : "bg-red-50 text-red-700"
              }`}
            >
              {review.counted === expected
                ? "✓ La caja cuadra"
                : review.counted > expected
                  ? `Sobran ${money(review.counted - expected)}`
                  : `Faltan ${money(expected - review.counted)}`}
            </p>
          )}
          <p className="text-cafe-600">Al cerrar ya no se pueden registrar ventas en este turno.</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-secondary py-3" onClick={() => setReview(null)}>
              ← Corregir conteo
            </button>
            <button
              type="button"
              className="btn-primary py-3"
              onClick={() => {
                confirmed.current = true;
                formRef.current?.requestSubmit();
              }}
            >
              Sí, cerrar caja
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
