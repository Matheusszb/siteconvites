import Link from "next/link";
import { catalogForManager } from "./auth";
import Manager from "./Manager";
import Tabs from "./Tabs";

export const metadata = { title: "Gerenciar presentes · Felipe & Mirella" };
export default async function ManageGifts({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { event, list } = await catalogForManager((await params).id);
  return (
    <>
      <Link href={"/painel/eventos/" + event.id}>← {event.title}</Link>
      <Tabs event={event} manage />
      <Manager eventId={event.id} initial={list} />
    </>
  );
}
