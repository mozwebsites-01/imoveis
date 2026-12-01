"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid min-h-[70vh] place-items-center px-5 text-center"><div>
      <h1 className="text-3xl font-bold">Ocorreu um erro inesperado</h1><p className="mt-3 text-muted">Pedimos desculpa. Tente novamente dentro de instantes.</p>
      <button onClick={reset} className="btn-primary mt-8">Tentar novamente</button></div></div>
  );
}
