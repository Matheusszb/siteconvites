import { site } from "@/lib/model";
import { local } from "../store";
import { invitation } from "@/app/invitation/public";
import { path, slug } from "../details";
import { Album } from "../Forms";
import { Camera } from "lucide-react";
import s from "../style.module.css";
export const metadata = {
  title: { absolute: "Compartilhe suas memórias | Iara & John" },
  alternates: { canonical: site + path + "/fotos" },
};
export const dynamic = "force-dynamic";
export default async function Photos() {
  if (!local) await invitation(slug, false);
  return (
    <main className={s.root}>
      <section className={s.block}>
        <Camera />
        <h1 className={s.albumHeading}>Compartilhe suas memórias</h1>
        <Album />
      </section>
    </main>
  );
}
