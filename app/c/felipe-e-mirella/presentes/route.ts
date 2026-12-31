import { invitation } from "@/app/invitation/public";
import { slug } from "../details";
import { publicGifts } from "../gift-data";

export async function GET(request: Request) {
  const event = await invitation(slug, false);
  const data = await publicGifts(event.id);
  if (!data.revision) return new Response(null, { status: 503 });
  const headers = {
    "Cache-Control": "private, no-store",
    ETag: '"' + data.revision + '"',
  };
  if (request.headers.get("if-none-match") === headers.ETag)
    return new Response(null, { status: 304, headers });
  return Response.json(data, { headers });
}
