import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AmigosFormDialog } from '@/features/amigos/components/amigos/AmigosFormDialog';
import { HeRestauracionFormDialog } from '@/features/he-restauracion/components/he-restauracion/HeRestauracionFormDialog';

const person = { id: 'a', nombre: 'Eva', telefono: '300', notas: 'x' };

describe.each([
  [
    'friend',
    (onSave: jest.Mock, edit: boolean) => (
      <AmigosFormDialog
        isOpen
        onClose={jest.fn()}
        isSaving={false}
        onSave={onSave}
        amigo={edit ? { ...person, migratedFrom: 'visitas' } : null}
      />
    ),
  ],
  [
    'restoration',
    (onSave: jest.Mock, edit: boolean) => (
      <HeRestauracionFormDialog
        isOpen
        onClose={jest.fn()}
        isSaving={false}
        onSave={onSave}
        heRestauracion={edit ? person : null}
      />
    ),
  ],
])('%s form', (_name, dialog) => {
  it('sends the fields that were emptied', async () => {
    const onSave = jest.fn();
    render(dialog(onSave, true));

    fireEvent.change(screen.getByDisplayValue('300'), {
      target: { value: ' ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ nombre: 'Eva', telefono: '', notas: 'x' })
      )
    );
  });
});
