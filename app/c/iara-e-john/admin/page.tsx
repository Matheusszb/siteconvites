import { redirect, notFound } from "next/navigation";
import { identity } from "@/lib/db";
import { site } from "@/lib/model";
import { path } from "../details";
import {
  adminId,
  local,
  localPassword,
  registry,
  photos,
  answers,
} from "../store";
import Panel, { Login } from "./Panel";
import QRCode from "qrcode";
import s from "../style.module.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Painel dos noivos",
  robots: { index: false, follow: false },
};
export default async function Page() {
  const event = await adminId();
  if (!event) {
    if (!local) {
      if (!(await identity())) redirect("/login");
      notFound();
    }
    localPassword();
    return (
      <main className={s.root + " " + s.admin}>
        <Login />
      </main>
    );
  }
  const [{ items: gifts, payment }, album, qr] = await Promise.all([
    registry(true),
    photos(),
    QRCode.toDataURL(site + path + "/fotos", {
      width: 1000,
      margin: 4,
      errorCorrectionLevel: "M",
    }),
  ]);
  return (
    <main className={s.root + " " + s.admin}>
      <h1>Iara &amp; John</h1>
      <Panel
        gifts={gifts}
        payment={payment}
        photos={album}
        answers={local ? answers() : null}
        event={event}
        qr={qr}
        url={site + path + "/fotos"}
      />
    </main>
  );
}
