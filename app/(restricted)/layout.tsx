import { access } from "@/lib/db";
import Nav from "./Nav";
export const dynamic = "force-dynamic";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { admin, p } = await access();
  return (
    <div className="ui dashboard">
      <Nav admin={admin} name={p.name} />
      <main className="stack">{children}</main>
    </div>
  );
}
