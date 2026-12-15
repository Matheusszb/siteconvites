"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="ui access">
      <div className="box stack">
        <h1>Não foi possível carregar os dados.</h1>
        <button className="btn" onClick={reset}>
          Tentar novamente
        </button>
      </div>
    </main>
  );
}
