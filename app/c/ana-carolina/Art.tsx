import { Flower2 } from "lucide-react";
import { art } from "./details";
import artwork from "./artwork.json";
import s from "./invitation.module.css";
export function Art({
  name,
  className,
  eager = false,
}: {
  name: keyof typeof artwork;
  className?: string;
  eager?: boolean;
}) {
  const [width, height] = artwork[name];
  return (
    <img
      src={art(name)}
      width={width}
      height={height}
      className={className}
      alt=""
      aria-hidden="true"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable="false"
    />
  );
}
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`${s.ornament} ${className}`} aria-hidden="true">
      <span />
      <Flower2 size={23} strokeWidth={1.15} />
      <span />
    </div>
  );
}
