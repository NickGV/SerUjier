import { act, renderHook, waitFor } from '@testing-library/react';
import { useFirebaseCRUD } from '@/shared/hooks/useFirebaseCRUD';

const mockAddDoc = jest.fn(async (..._args: unknown[]) => ({ id: 'new' }));
const mockUpdateDoc = jest.fn(async (..._args: unknown[]) => undefined);

jest.mock('firebase/firestore', () => ({
  ...jest.requireActual('firebase/firestore'),
  addDoc: (...args: unknown[]) => mockAddDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  getDocs: async () => ({
    docs: [{ id: 'a', data: () => ({ nombre: 'Eva', telefono: '300' }) }],
  }),
}));
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

type Person = { id: string; nombre: string; telefono?: string };

const renderCrud = async () => {
  const { result } = renderHook(() =>
    useFirebaseCRUD<Person>({ collectionName: 'amigos' })
  );
  await waitFor(() => expect(result.current.items).toHaveLength(1));
  return result;
};

beforeEach(() => jest.clearAllMocks());

describe('useFirebaseCRUD', () => {
  it('clears an emptied field when updating', async () => {
    const result = await renderCrud();

    await act(() => result.current.updateItem('a', { telefono: '' }));

    expect(mockUpdateDoc.mock.calls[0][1]).toEqual({ telefono: '' });
    expect(result.current.items).toEqual([
      { id: 'a', nombre: 'Eva', telefono: '' },
    ]);
  });

  it('still leaves out empty fields when creating', async () => {
    const result = await renderCrud();

    await act(() => result.current.addItem({ nombre: 'Luz', telefono: '' }));

    expect(mockAddDoc.mock.calls[0][1]).toEqual({ nombre: 'Luz' });
  });
});
