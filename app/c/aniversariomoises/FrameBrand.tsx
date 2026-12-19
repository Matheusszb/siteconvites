import { art } from "@/convites/aniversariomoises/config";
import s from "./birthday.module.css";

// Opaque ornaments cover the source video's corner labels in every phase.
export default function FrameBrand() {
  return (
    <div className={s.frameBrand} aria-hidden="true" data-frame-brand>
      <div className={s.frameTop}>
        <span>
          M<i>A</i>
        </span>
      </div>
      <div className={s.frameBottom}>
        <img src={art("divisoria")} width="2172" height="724" alt="" />
      </div>
    </div>
  );
}
