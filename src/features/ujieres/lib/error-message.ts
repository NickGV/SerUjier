export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Error del servidor';
