import type { CSSProperties } from "react";

/** Props of {@link TiltShot}. */
interface TiltShotProps {
  /** Address of the screenshot. */
  src: string;
  /** What the screenshot shows, for readers who cannot see it. */
  alt: string;
  /** Which side the screen turns toward. */
  side: "left" | "right";
}

/** A launcher screenshot seen in perspective; it turns to face the reader on hover or focus. */
export function TiltShot({ src, alt, side }: TiltShotProps) {
  const style = { "--turn": side === "left" ? "14deg" : "-14deg" } as CSSProperties;
  return (
    <div className="group [perspective:1800px]" style={style}>
      <div className="relative transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] [transform:rotateY(var(--turn))_rotateX(6deg)] group-hover:[transform:rotateY(0deg)_rotateX(0deg)] group-focus-within:[transform:rotateY(0deg)_rotateX(0deg)] motion-reduce:[transform:none]">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="aspect-[1208/722] w-full rounded-[12px] border border-white/10 object-cover shadow-[0_34px_80px_-24px_rgb(0_0_0/0.85)]"
        />
        <span
          className="pointer-events-none absolute inset-0 rounded-[12px] bg-[linear-gradient(120deg,rgb(255_255_255/0.07),transparent_35%)]"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
