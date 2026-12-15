import "./base.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import { site } from "@/lib/model";
export const metadata = {
  metadataBase: new URL(site),
  title: { default: "MTS Arts Convites", template: "%s | MTS Arts Convites" },
  robots: { index: false, follow: false },
  authors: [{ name: "Matheus de Souza Carvalho" }],
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
