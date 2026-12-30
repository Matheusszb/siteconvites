import { renderWedding } from "./Wedding";
export { metadata } from "./Wedding";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  return renderWedding(false, (await searchParams).preview === "1");
}
