import { pages, published } from "@/lib/registry";
import type { EventRow } from "@/lib/model";
import { PublishedLinks } from "./Live";
export function Links({
  e,
  preview = false,
}: {
  e: EventRow;
  preview?: boolean;
}) {
  if (!published(e))
    return preview && pages.includes(e.slug) ? (
      <a href={"/c/" + e.slug + "?preview=1"} target="_blank" rel="noreferrer">
        Prévia privada
      </a>
    ) : (
      <p>Link indisponível para convidados.</p>
    );
  return <PublishedLinks e={{ slug: e.slug, title: e.title }} />;
}
