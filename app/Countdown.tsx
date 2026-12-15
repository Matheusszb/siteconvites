"use client";
import { useEffect, useState } from "react";
export default function Countdown({ at }: { at: string }) {
  const [seconds, set] = useState<number>();
  useEffect(() => {
    function tick() {
      set(Math.max(0, Math.floor((Date.parse(at) - Date.now()) / 1000)));
    }
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [at]);
  const n = seconds || 0;
  return (
    <div className="count" aria-label="Contagem regressiva">
      {["Dias", "Horas", "Minutos", "Segundos"].map((x, i) => (
        <span key={x}>
          <strong>
            {seconds === undefined
              ? "–"
              : String(
                  [
                    Math.floor(n / 86400),
                    Math.floor(n / 3600) % 24,
                    Math.floor(n / 60) % 60,
                    n % 60,
                  ][i],
                ).padStart(2, "0")}
          </strong>
          {x}
        </span>
      ))}
    </div>
  );
}
