import { invitation } from "@/app/invitation/public";
import Wedding from "./Wedding";
export const metadata = { title: "Convite de casamento" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const preview = (await searchParams).preview === "1";
  const e = await invitation("valeria-e-thiago", preview);
  return <Wedding e={e} preview={preview} />;
}
