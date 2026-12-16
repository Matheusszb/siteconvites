export function celebrationStyle(kind: string) {
  const event = kind.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  if (/\b(15|quinze)(\s*anos)?\b|debutante/.test(event)) return "debutante";
  if (/infantil|crianca|kids/.test(event)) return "kids";
  if (/casamento|matrimonio|bodas|wedding/.test(event)) return "wedding";
  return "classic";
}

const between = (low: number, high: number) =>
  low + Math.random() * (high - low);

// Sample each trajectory just once. The compositor interpolates the frames
// without a canvas redraw or React updates on each frame.
export function celebrate(
  layer: HTMLElement,
  title: HTMLElement,
  style: ReturnType<typeof celebrationStyle>,
) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || !layer.animate || document.hidden) return;
  const kids = style === "kids";
  const luminous = style === "debutante";
  const width = layer.clientWidth,
    height = layer.clientHeight;
  const text = title.getBoundingClientRect();
  const count = (width < 600 ? 46 : 68) + (kids ? 18 : 0);
  const animations: Animation[] = [];
  let pending = count;

  function stop() {
    motion.removeEventListener("change", stop);
    document.removeEventListener("visibilitychange", stop);
    for (const animation of animations) animation.cancel();
    layer.replaceChildren();
  }
  motion.addEventListener("change", stop);
  document.addEventListener("visibilitychange", stop);

  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;
    const sparkle = Math.random() < (luminous ? 0.62 : kids ? 0.15 : 0.32);
    const piece = document.createElement("i");
    piece.dataset.shape = sparkle
      ? i % 3
        ? "light"
        : "star"
      : kids
        ? i % 3
          ? "ribbon"
          : "disc"
        : style === "wedding" && i % 3
          ? "petal"
          : "ribbon";
    const color = sparkle
      ? i % 2
        ? 2
        : 3
      : 1 + Math.floor(Math.random() * (kids ? 5 : 3));
    piece.style.color = "var(--confetti-" + color + ")";
    layer.appendChild(piece);

    const startX = side === 1 ? -10 : width + 10;
    const startY = height * between(0.49, 0.79);
    const drift = width * between(0.16, 0.73) * side;
    const lift = height * between(0.26, kids ? 0.76 : 0.59);
    const peak = between(0.33, 0.48);
    const size = between(0.55, 1.15) * (kids ? 1.28 : 1);
    const spin = between(220, kids ? 1200 : 670) * side;
    const phase = between(0, Math.PI * 2);
    const frames: Keyframe[] = [];
    for (let frame = 0; frame <= 30; frame++) {
      const t = frame / 30;
      // Air resistance slows the horizontal travel. Gravity takes over
      // at the apex as each piece turns and flutters on its way down.
      const flutter = Math.sin(phase + t * 15);
      const x = startX + drift * (1 - Math.exp(-3 * t)) + t * 22 * flutter;
      const y = startY + lift * ((t / peak - 1) ** 2 - 1);
      const turn = sparkle ? 0 : 72 * flutter;
      const glint = sparkle ? 0.72 + 0.27 * flutter : 0.92;
      // Keep the message legible, even when the card fills a mobile screen.
      const distance = Math.max(text.left - x, x - text.right, text.top - y);
      const visibility = Math.min(1, Math.max(0.08, distance / 35));
      frames.push({
        transform: `translate3d(${x}px,${y}px,0) rotate(${spin * t}deg) rotateX(${turn}deg) scale(${size})`,
        opacity: visibility * glint * Math.min(1, t * 14, (1 - t) * 2.6),
      });
    }
    const flight = piece.animate(frames, {
      duration: between(1650, 2850) * (kids ? 0.78 : luminous ? 1.12 : 1),
      delay: i < 6 ? 0 : between(0, 270),
      fill: "backwards",
    });
    animations.push(flight);
    flight.onfinish = () => {
      piece.remove();
      if (--pending === 0) stop();
    };
  }
  return stop;
}
