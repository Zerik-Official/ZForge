import type { ImgHTMLAttributes } from "react";
import { useLang } from "@/lib/i18n";
import { useImageViewer } from "@/lib/viewer";

/** Props of {@link ZoomImage}: those of an `<img>`, with a required address and description. */
interface ZoomImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  /** Address of the image. */
  src: string;
  /** What the image shows; it also names the button and captions the viewer. */
  alt: string;
  /** Classes of the button around the image. */
  buttonClassName?: string;
}

/**
 * An image that opens in the full screen viewer when clicked or activated with the keyboard.
 *
 * @param props - The image attributes, plus the classes of the button around it.
 */
export function ZoomImage({ src, alt, buttonClassName = "", ...image }: ZoomImageProps) {
  const { m } = useLang();
  const openImage = useImageViewer();
  return (
    <button
      type="button"
      onClick={() => openImage({ src, alt })}
      className={`zoom-image cursor-zoom-in ${buttonClassName}`}
      aria-label={alt ? `${m.viewer.open}: ${alt}` : m.viewer.open}
    >
      <img src={src} alt={alt} {...image} />
    </button>
  );
}
