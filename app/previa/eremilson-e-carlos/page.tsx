import { identity } from "@/lib/db";
import { notFound } from "next/navigation";
import Birthday from "@/app/c/eremilson-e-carlos/Birthday";
import { proof } from "@/app/c/eremilson-e-carlos/details";
import {
  houseAddress,
  withLocation,
} from "@/app/c/eremilson-e-carlos/location";
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#002440",
};
export const metadata = {
  title: { absolute: "Eremilson & Carlos | Prévia do convite" },
  robots: { index: false, follow: false },
};
export default async function Preview() {
  if (
    process.env.NODE_ENV !== "development" &&
    process.env.VERCEL_ENV !== "preview" &&
    !(await identity())?.admin
  )
    notFound();
  return (
    <Birthday e={withLocation({ ...proof, address: houseAddress })} preview />
  );
}
