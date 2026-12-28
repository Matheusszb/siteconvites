"use client";
export default function ErrorPage() {
  return (
    <main className="ui access">
      <div className="box stack">
        <h1>Não foi possível carregar os dados.</h1>
        <button className="btn" onClick={() => window.location.reload()}>
          Tentar novamente
        </button>
      </div>
    </main>
  );
}
