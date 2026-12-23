/**
 * Purpose: Calm, on-brand loading indicator: two scissor blades that open and close,
 * with a dashed "cut line" that draws beneath them.
 * Why: Waiting for the barber's availability should feel intentional, not broken.
 * Inputs/Props: size ("small" | "medium" | "large") and an optional visible label.
 * Output/Returns: An accessible status element. Animation is plain CSS (transform and
 * opacity only) and is replaced by a static icon when the visitor prefers reduced motion.
 */

interface ScissorsLoaderProps {
  size?: "small" | "medium" | "large";
  label?: string;
  /** Hides the visible label but keeps it for screen readers. */
  inline?: boolean;
}

export function ScissorsLoader({
  size = "medium",
  label = "Loading...",
  inline = false,
}: ScissorsLoaderProps) {
  return (
    <span
      className={`scissors-loader scissors-loader-${size}${inline ? " is-inline" : ""}`}
      role="status"
      aria-live="polite"
    >
      <svg
        className="scissors-loader-svg"
        viewBox="0 0 64 64"
        aria-hidden="true"
        focusable="false"
      >
        {/* Dashed cut line that draws in under the blades. */}
        <line
          className="scissors-cut-line"
          x1="14"
          y1="54"
          x2="58"
          y2="54"
        />

        {/* Upper blade and its handle ring, pivoting around (32, 32). */}
        <g className="scissors-blade scissors-blade-a">
          <path d="M32 32 L58 32" />
          <path d="M32 32 L14 32" />
          <circle cx="9" cy="32" r="6" />
        </g>

        {/* Lower blade and its handle ring. */}
        <g className="scissors-blade scissors-blade-b">
          <path d="M32 32 L58 32" />
          <path d="M32 32 L14 32" />
          <circle cx="9" cy="32" r="6" />
        </g>

        <circle className="scissors-pivot" cx="32" cy="32" r="2.4" />
      </svg>

      <span className={inline ? "visually-hidden" : "scissors-loader-label"}>
        {label}
      </span>
    </span>
  );
}
