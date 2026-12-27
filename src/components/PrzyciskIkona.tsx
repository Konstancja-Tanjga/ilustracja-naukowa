export const IKONY = {
  dodaj: 'M12 5v14M5 12h14',
  edytuj: 'M4 20l1-4.5L16.5 4a2 2 0 0 1 3 3L8 18.5zM14.5 6l3.5 3.5',
  usun: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5',
};

/**
 * A button that shows only an icon. Big Hat has none on purpose, because such
 * buttons tend to have no name; here the name is required, read by screen
 * readers and shown as a tooltip.
 */
export function PrzyciskIkona({ ikona, nazwa, onClick }: { ikona: keyof typeof IKONY; nazwa: string; onClick: () => void }) {
  return (
    <button type="button" className="przycisk-ikona" aria-label={nazwa} title={nazwa} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={IKONY[ikona]} />
      </svg>
    </button>
  );
}
