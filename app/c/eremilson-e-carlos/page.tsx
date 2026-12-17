import { invitation } from "@/app/invitation/public";
import { site } from "@/lib/model";
import { beachSlug } from "@/lib/beach";
import { folder } from "./details";
import { withLocation } from "./location";
import Birthday from "./Birthday";
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#002440",
};
const url = site + "/c/" + beachSlug,
  title = "Eremilson & Carlos | Três Brindes à Beira-Mar";
export const metadata = {
  title: { absolute: title },
  description:
    "Dois aniversários. Três motivos para brindar. Uma surpresa para compartilhar.",
  robots: { index: false, follow: false },
  alternates: { canonical: url },
  openGraph: {
    url,
    title,
    images: [
      { url: site + folder + "compartilhamento.jpg", width: 1200, height: 630 },
    ],
  },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const preview = (await searchParams).preview === "1";
  return (
    <Birthday
      e={withLocation(await invitation(beachSlug, preview))}
      preview={preview}
    />
  );
}
