/**
 * A full screen viewer for screenshots, shared by the whole site so any image can be enlarged
 * without zooming the page.
 */

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { FaXmark } from "react-icons/fa6";
import { useLang } from "./i18n";

/** An image open in the viewer. */
export interface ViewerImage {
  /** Address of the image. */
  src: string;
  /** What the image shows; also its caption. */
  alt: string;
}

/** Opens an image in the viewer. */
type OpenImage = (image: ViewerImage) => void;

const ViewerContext = createContext<OpenImage | null>(null);

/**
 * Provides the image viewer: a modal `<dialog>` that shows one image as large as the window
 * allows. Escape, the close button or a click outside the image closes it, and the focus goes
 * back to the element that opened it.
 *
 * @param props.children - The application.
 */
export function ImageViewerProvider({ children }: { children: ReactNode }) {
  const { m } = useLang();
  const [image, setImage] = useState<ViewerImage | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = useCallback<OpenImage>((next) => setImage(next), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !image || dialog.open) return;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
  }, [image]);

  /** Forgets the image and lets the page scroll again once the dialog has closed. */
  function handleClose() {
    setImage(null);
    document.documentElement.style.overflow = "";
  }

  return (
    <ViewerContext.Provider value={open}>
      {children}
      <dialog
        ref={dialogRef}
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        aria-label={image?.alt}
        className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 text-bone backdrop:bg-basalt-950/90 backdrop:backdrop-blur-sm"
      >
        {image ? (
          <figure className="viewer-in flex flex-col items-center gap-3 p-3 sm:p-5">
            <img
              src={image.src}
              alt={image.alt}
              className="max-h-[86dvh] max-w-[94vw] rounded-[12px] border border-white/12 object-contain shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)]"
            />
            <figcaption className="max-w-[94vw] text-center text-sm text-bone-soft">{image.alt}</figcaption>
          </figure>
        ) : null}
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="fixed top-4 right-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-basalt-800/90 text-bone transition-colors hover:bg-basalt-700"
          aria-label={m.viewer.close}
        >
          <FaXmark className="h-5 w-5" aria-hidden="true" />
        </button>
      </dialog>
    </ViewerContext.Provider>
  );
}

/**
 * Function that opens an image in the viewer.
 *
 * @returns The opener of the nearest {@link ImageViewerProvider}.
 * @throws When called outside {@link ImageViewerProvider}.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useImageViewer(): OpenImage {
  const open = useContext(ViewerContext);
  if (!open) throw new Error("useImageViewer must be used inside ImageViewerProvider");
  return open;
}
