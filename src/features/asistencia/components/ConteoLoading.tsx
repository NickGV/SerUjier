export function ConteoLoading({ loadingEdit }: { loadingEdit: boolean }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4" />
        <p className="text-slate-600">
          {loadingEdit ? 'Cargando datos para edición...' : 'Cargando datos...'}
        </p>
      </div>
    </div>
  );
}
