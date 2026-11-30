/**
 * The ZForge sigil: a Z crossed by an axis inside a hexagon. It is decorative, so the text next
 * to it names the brand.
 *
 * @param props.className - Size and color classes; the strokes use `currentColor`.
 */
export function Sigil({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M50 6 L88 28 V72 L50 94 L12 72 V28 Z" />
      <path d="M31 32 H69 L31 68 H69" />
      <path d="M50 18 V82" />
      <path d="M41 50 H59" />
    </svg>
  );
}
