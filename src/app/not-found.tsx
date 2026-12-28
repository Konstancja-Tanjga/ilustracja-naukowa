import { ButtonLink } from '@/components/ButtonLink';

export default function NotFound() {
  return (
    <div className="page">
      <h1 className="naglowek-kursu__tytul">Nie ma takiej strony</h1>
      <p>Może ten moduł jest jeszcze w przygotowaniu.</p>
      <ButtonLink variant="secondary" href="/plan">Plan kursu</ButtonLink>
    </div>
  );
}
