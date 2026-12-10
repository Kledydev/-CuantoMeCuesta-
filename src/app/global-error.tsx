"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafc",
          color: "#0f172a",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          padding: "24px",
        }}
      >
        <div style={{ maxWidth: "480px", textAlign: "center" }}>
          <p style={{ fontSize: "56px", fontWeight: 800, margin: 0, color: "#2563eb" }}>
            ¿CuántoMeCuesta?
          </p>
          <h1 style={{ fontSize: "20px", marginTop: "16px" }}>
            Algo salió mal · Something went wrong
          </h1>
          <p style={{ color: "#475569", fontSize: "14px", lineHeight: 1.6 }}>
            Recarga la página para continuar. · Reload the page to continue.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "20px",
              border: 0,
              borderRadius: "12px",
              background: "#2563eb",
              color: "#fff",
              padding: "12px 20px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Reintentar · Retry
          </button>
        </div>
      </body>
    </html>
  );
}
