import { invitation } from "@/app/invitation/public";
import { accepting, site } from "@/lib/model";
import { event, art } from "@/convites/aniversariomoises/config";
import Birthday from "./Birthday";
import { presentation } from "./presentation";

const url = `${site}/c/${event.slug}`;
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0c0a08",
};
export const metadata = {
  title: { absolute: `${event.name} · ${event.age} anos` },
  description: `Venha celebrar comigo! ${event.dateLabel}. ${event.venue}.`,
  alternates: { canonical: url },
  robots: { index: false, follow: false },
  openGraph: {
    url,
    title: `${event.name} · ${event.age} anos`,
    description: "Você faz parte dessa celebração.",
    images: [
      {
        url: art("compartilhamento").replace(".webp", ".jpg"),
        width: 1200,
        height: 630,
      },
    ],
  },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const preview = (await searchParams).preview === "1";
  const e = await invitation(event.slug, preview);
  return (
    <Birthday
      id={e.id}
      limit={e.per_group}
      closed={!accepting(e)}
      preview={preview}
      info={presentation(e)}
    />
  );
}
