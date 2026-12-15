import Home from "./Home";
import "./home.css";
export const metadata = {
  title: "MTS Arts Convites | Convites digitais personalizados",
  description:
    "Convites digitais sob medida com abertura cinematográfica, confirmação de presença e painel exclusivo para organizar sua lista de convidados.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: { images: ["/atelie.webp"], locale: "pt_BR" },
};
export default function Page() {
  return <Home />;
}
