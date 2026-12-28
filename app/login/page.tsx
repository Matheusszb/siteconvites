import Access from "../Access";
import { identity } from "@/lib/db";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = { title: "Área do Cliente" };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ sessao?: string }>;
}) {
  const user = await identity();
  if (user) redirect(user.admin ? "/admin" : "/painel");
  return (
    <Access sessionMissing={(await searchParams).sessao === "verificar"} />
  );
}
