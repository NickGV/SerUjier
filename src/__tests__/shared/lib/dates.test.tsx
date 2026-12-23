import { render } from '@testing-library/react';
import { AmigosList } from '@/features/amigos/components/amigos/AmigosList';
import { HeRestauracionList } from '@/features/he-restauracion/components/he-restauracion/HeRestauracionList';
import { MiembroCard } from '@/features/miembros/components/miembros/MiembroCard';
import { MiembroInfoCard } from '@/features/miembros/components/miembros/MiembroInfoCard';
import { formatFechaCreacion } from '@/features/ujieres/lib/format';
import { parseFecha, todayISODate } from '@/shared/lib/dates';

describe('todayISODate', () => {
  it('formats a given date as local YYYY-MM-DD', () => {
    expect(todayISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('pads single-digit months and days', () => {
    expect(todayISODate(new Date(2026, 8, 9))).toBe('2026-09-09');
  });

  it('never shifts to the next UTC day for a late-evening local time', () => {
    // 23:30 local time must still report the same local calendar day.
    expect(todayISODate(new Date(2026, 5, 15, 23, 30))).toBe('2026-06-15');
  });
});

describe('parseFecha', () => {
  it('reads a date without a time as that day here', () => {
    expect(parseFecha('2026-12-23')).toEqual(new Date(2026, 11, 23));
  });

  it('keeps the moment of a date with a time', () => {
    expect(parseFecha('2026-12-24T01:30:00.000Z')).toEqual(
      new Date(2026, 11, 23, 20, 30)
    );
  });
});

describe('a stored date without a time shows its own day', () => {
  const person = {
    id: 'a',
    nombre: 'Eva',
    categoria: 'hermana' as const,
    esMiembro: true,
    fechaRegistro: '2026-12-23',
    migratedFrom: null,
  };

  it.each([
    [
      'the list of amigos',
      <AmigosList key="a" amigos={[person]} searchTerm="" />,
      '23/12/2026',
    ],
    [
      'the list of hermanos en restauración',
      <HeRestauracionList key="h" heRestauracion={[person]} searchTerm="" />,
      '23/12/2026',
    ],
    [
      'the list of miembros',
      <MiembroCard
        key="m"
        miembro={person}
        canEdit
        canDelete
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
      '23/12/2026',
    ],
    [
      'the detail of a miembro',
      <MiembroInfoCard key="d" miembro={person} />,
      '23 de diciembre de 2026',
    ],
  ])('in %s', (_screen, view, shown) => {
    const { container } = render(view);
    expect(container).toHaveTextContent(shown);
  });

  it('in the account of an ujier', () => {
    expect(formatFechaCreacion('2026-12-23')).toBe('23 de diciembre de 2026');
  });
});
