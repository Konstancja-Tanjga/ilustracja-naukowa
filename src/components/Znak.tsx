/** The course's mark: a leaf drawn as a botanical outline, with its midrib and veins. */
export function Znak({ klasa = 'znak' }: { klasa?: string }) {
  return (
    <svg className={klasa} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path
        d="M16 29 C16 22 16 14 16 4 M16 4 C24 8 27 16 23 23 C21 26 18 28 16 29 C14 28 11 26 9 23 C5 16 8 8 16 4 Z M16 12 L21 9.5 M16 17 L22.5 14 M16 22 L21 20 M16 12 L11 9.5 M16 17 L9.5 14 M16 22 L11 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
