import { render, screen } from '@testing-library/react';
import AmigoDetail from '@/app/(dashboard)/amigos/[id]/page';

const mockPermissions = { canEdit: false, canDelete: false };
let mockFecha = '';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'a1' }),
  useRouter: () => ({ back: jest.fn(), push: jest.fn() }),
}));
jest.mock('@/shared/hooks/use-permisos', () => ({
  useModulePermissions: () => mockPermissions,
}));
jest.mock('@/shared/firebase/amigos', () => ({
  ...jest.requireActual('@/shared/firebase/amigos'),
  getAmigoById: async () => ({
    id: 'a1',
    nombre: 'Eva',
    fechaRegistro: mockFecha,
  }),
}));

const buttons = async (permissions: typeof mockPermissions) => {
  Object.assign(mockPermissions, permissions);
  render(<AmigoDetail />);
  await screen.findByRole('button', { name: /volver/i });
  return {
    edit: screen.queryByRole('button', { name: 'Editar' }) !== null,
    remove: screen.queryByRole('button', { name: 'Eliminar' }) !== null,
  };
};

describe('friend detail page', () => {
  it.each([
    [
      { canEdit: false, canDelete: false },
      { edit: false, remove: false },
    ],
    [
      { canEdit: true, canDelete: false },
      { edit: true, remove: false },
    ],
    [
      { canEdit: false, canDelete: true },
      { edit: false, remove: true },
    ],
  ])('with %j offers %j', async (permissions, expected) => {
    expect(await buttons(permissions)).toEqual(expected);
  });

  it('shows the day of a date without a time', async () => {
    mockFecha = '2026-12-23';
    render(<AmigoDetail />);
    expect(
      (await screen.findAllByText('23 de diciembre de 2026')).length
    ).toBeGreaterThan(0);
    mockFecha = '';
  });

  it('says so when there is no registration date', async () => {
    render(<AmigoDetail />);

    expect(await screen.findAllByText('Sin fecha')).toHaveLength(3);
    expect(screen.queryByText(/Invalid Date|NaN/)).not.toBeInTheDocument();
  });
});
