import { TreePalm } from "lucide-react";
import { art } from "./presentation";
import s from "./birthday.module.css";
export function Leaves() {
  return (
    <div aria-hidden className={s.leaves}>
      <img src={art("folhagem-esquerda")} alt="" />
      <img src={art("folhagem-direita")} alt="" />
    </div>
  );
}
export function Mark() {
  return <img className={s.mark} alt="E & C" src={art("monograma-ec")} />;
}
export function Ornament() {
  return (
    <span className={s.ornament} aria-hidden>
      <TreePalm strokeWidth={1.45} />
    </span>
  );
}

export function Sparkles() {
  return (
    <span className={s.sparks} aria-hidden>
      {Array.from({ length: 22 }, (_, i) => (
        <i
          key={i}
          style={{
            rotate: i * 137.5 + "deg",
            animationDelay: (i % 5) * 0.06 + "s",
          }}
        />
      ))}
    </span>
  );
}
