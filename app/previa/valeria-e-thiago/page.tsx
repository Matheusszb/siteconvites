import { notFound } from "next/navigation";
import Wedding from "@/app/c/valeria-e-thiago/Wedding";
export default function Preview() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <Wedding
      preview
      e={{
        id: "",
        slug: "valeria-e-thiago",
        starts_at: "2027-01-16T11:30:00-03:00",
        deadline: "2027-01-06T23:59:59-03:00",
        venue: "Restaurante Bodegon",
        address: "Estrada da Boiada, 2260 – Aquários, Vinhedo – SP",
        accepting: true,
        per_group: 20,
      }}
    />
  );
}
