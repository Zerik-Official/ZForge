import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { t } from "@/locales/i18n";

/**
 * Properties for the {@link Modal} component.
 */
interface ModalProps {
  /** Controls the visibility state of the modal. */
  open: boolean;
  /** Callback fired when the modal requests to close (via backdrop, escape key, or close button). */
  onClose: () => void;
  /**
   * Width/height utility classes for the modal card container. @default "w-full max-w-lg max-h-[88vh]"
   */
  className?: string;
  /** The content elements rendered inside the modal body/structure. */
  children: ReactNode;
  /** If true, clicking outside the modal content container triggers `onClose`. @default true */
  closeOnBackdropClick?: boolean;
}

/**
 * Portal-based modal shell rendered directly into `document.body`.
 *
 * @example
 * ```tsx
 * <Modal onClose="{()" open="{isOpen}"> setIsOpen(false)}>
 *   <ModalHeader icon="fa-solid fa-gamepad" onClose="{()" title="Add Game"> setIsOpen(false)} />
 *   <ModalBody>Form content goes here...</ModalBody>
 *   <ModalFooter><Button onClick="{()"> setIsOpen(false)}>Cancel</Button></ModalFooter>
 * </Modal>
 * ```
 */
export function Modal({
  open,
  onClose,
  className = "w-full max-w-lg max-h-[88vh]",
  children,
  closeOnBackdropClick = true,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      data-zf="modal.overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-6 animate-[fadeIn_0.16s_ease_both]"
      onClick={closeOnBackdropClick ? onClose : undefined}
    >
      <div
        data-zf="modal"
        className={`flex flex-col overflow-hidden rounded-(--radius-lg) border border-(--border-strong) bg-(--bg-card) shadow-(--shadow-lg) animate-[popIn_0.18s_ease-out_both] ${className}`}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Properties for the {@link ModalHeader} component.
 */
interface ModalHeaderProps {
  /** FontAwesome icon class string rendered in the header badge. */
  icon: string;
  /** Main title heading text. */
  title: string;
  /** Optional secondary subtitle text displayed beneath the title. */
  subtitle?: string;
  /** Callback fired when clicking the close button. */
  onClose: () => void;
}

/** Standard modal header featuring an icon badge, title, optional subtitle, and close button. */
export function ModalHeader({ icon, title, subtitle, onClose }: ModalHeaderProps) {
  return (
    <div data-zf="modal.header" className="flex shrink-0 items-center justify-between border-b border-(--border) px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-[7px] bg-(--bg-elevated)">
          <i className={`${icon} text-[14px] text-(--primary)`} />
        </div>
        <div className="flex flex-col gap-0.5">
          <h2 className="text-[17px] leading-tight font-[650] text-(--text)">{title}</h2>
          {subtitle ? <span className="text-[12.5px] text-(--muted)">{subtitle}</span> : null}
        </div>
      </div>
      <button
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] text-(--muted) transition-colors hover:bg-(--bg-hover) hover:text-(--text) cursor-pointer"
        onClick={onClose}
        aria-label={t("common.close")}
      >
        <i className="fa-solid fa-xmark text-[13px]" />
      </button>
    </div>
  );
}

/**
 * Properties for the {@link ModalBody} component.
 */
interface ModalBodyProps {
  /** Content to display within the scrollable body container. */
  children: ReactNode;
  /** Additional CSS utility classes to override or extend layout behavior. */
  className?: string;
}

/**
 *  Scrollable modal body container with padding and gap spacing.
 */
export function ModalBody({ children, className = "" }: ModalBodyProps) {
  return (
    <div data-zf="modal.body" className={`flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-5 will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Properties for the {@link ModalFooter} component.
 */
interface ModalFooterProps {
  /** Action elements (typically buttons) rendered inside the footer. */
  children: ReactNode;
}

/** Right-aligned action button container pinned to the bottom of the modal. */
export function ModalFooter({ children }: ModalFooterProps) {
  return (
    <div data-zf="modal.footer" className="flex shrink-0 items-center justify-end gap-2 border-t border-(--border) px-6 py-4">
      {children}
    </div>
  );
}