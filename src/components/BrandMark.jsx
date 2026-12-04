export default function BrandMark({ size = 28, dark = false }) {
  const frameColor = dark ? "#F4F2ED" : "#141413";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Top-left viewfinder bracket */}
      <path
        d="M5 12V7C5 5.89543 5.89543 5 7 5H12"
        stroke={frameColor}
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      {/* Top-right viewfinder bracket */}
      <path
        d="M20 5H25C26.1046 5 27 5.89543 27 7V12"
        stroke={frameColor}
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      {/* Bottom-left viewfinder bracket */}
      <path
        d="M5 20V25C5 26.1046 5.89543 27 7 27H12"
        stroke={frameColor}
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      {/* Bottom-right viewfinder bracket */}
      <path
        d="M27 20V25C27 26.1046 26.1046 27 25 27H20"
        stroke={frameColor}
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      {/* Memory core dot */}
      <rect x="11.5" y="11.5" width="9" height="9" rx="2" fill="#E04F26" />
    </svg>
  );
}
