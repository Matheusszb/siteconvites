import Image from "next/image";
import { Gift } from "lucide-react";
import type { PublicGift } from "./catalog";

// The four vignette drawings follow the same pen weight, baseline and gold foil.
const drawings = {
  sofa: (
    <>
      <path d="M21 47V31q0-9 10-9h58q10 0 10 9v16M60 23v23M26 51q0-5 5-5h58q5 0 5 5v6H26Z" />
      <path d="M26 57v-9a8 8 0 0 0-16 0q0 5 4 7v12q0 3 4 3h84q4 0 4-3V55q4-2 4-7a8 8 0 0 0-16 0v9M20 70v6h6l2-6m64 0 2 6h6v-6M60 57v-8" />
      <path d="m30 40 6-13 15 5-4 13m24 0-2-12 14-5 6 12M5 77h110" />
    </>
  ),
  boleto: (
    <>
      <path d="M36 38V16h48v22M25 35H9v41h102V35H95M9 35l51 27 51-27M9 76l34-23m68 23L78 53M46 25h20M46 32h12M47 40h25" />
      <path d="M17 30l19-12m67 12L84 18M48 47h24M5 77h110M65 8l4-5m5 7 6-3M55 8l-4-5" />
    </>
  ),
  piscina: (
    <>
      <path d="M7 57q9 6 17 0t18 0 18 0 18 0 18 0 17 0M7 66q9 6 17 0t18 0 18 0 18 0 18 0 17 0M17 75q8 6 16 0t18 0 18 0 18 0 16 0" />
      <path d="M28 54V26a8 8 0 0 1 16 0v4m9 24V26a8 8 0 0 1 16 0v4M28 38h25M28 47h25M66 48h47M71 42a15 15 0 0 1 30 0ZM86 21v-7m14 12 5-5m-2 13 7-2" />
    </>
  ),
  churrasqueira: (
    <>
      <path d="M30 31h60a30 25 0 0 1-60 0ZM25 31h70M31 37h58M43 51 30 77m47-26 11 20M46 56l28 20M74 56 46 76M32 70h50M21 77h80" />
      <circle cx="88" cy="72" r="5" />
      <path d="M48 25c8-11-7-8 0-18m13 18c7-8-7-10 0-21m13 21c7-9-6-10 0-16M53 48h14M34 31l5-5m44 5 5-5M22 27l5-5" />
    </>
  ),
};
export function GiftArt({
  gift,
  size = 420,
}: {
  gift: Pick<PublicGift, "src" | "icon">;
  size?: number;
}) {
  if (gift.src)
    return (
      <Image
        unoptimized
        loading="lazy"
        width={size}
        height={size}
        src={gift.src}
        alt=""
      />
    );
  if (!gift.icon) return <Gift aria-hidden size={42} strokeWidth={1.25} />;
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 84"
      width="120"
      height="84"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {drawings[gift.icon]}
    </svg>
  );
}
