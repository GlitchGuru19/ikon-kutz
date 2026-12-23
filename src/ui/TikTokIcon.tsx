/** Small brand glyph; kept inline to avoid adding an icon package dependency. */
export function TikTokIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 4v10.5a4.5 4.5 0 1 1-4-4.47" />
      <path d="M14 4c.5 3 2.5 4.8 5.5 5" />
    </svg>
  );
}