// Pagina con un solo blocco (es. stato vuoto con un'unica azione): il blocco sta al centro dello spazio visibile,
// tra l'intestazione in alto e la barra di navigazione in basso, così l'azione è a portata di pollice.
export default function CenteredBlock({ children }) {
  return (
    <div className="flex items-center justify-center px-6 text-center" style={{ minHeight: "calc(100dvh - 12.5rem - env(safe-area-inset-bottom))" }}>
      <div className="w-full max-w-md space-y-3">{children}</div>
    </div>
  );
}
