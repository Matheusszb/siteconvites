import Access from "../Access";
export const metadata = { title: "Definir senha" };
export default async function New({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string }>;
}) {
  const { token_hash, type } = await searchParams;
  return <Access mode="new" token={token_hash} type={type} />;
}
