import { FileText } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';

interface MiembroDetailErrorProps {
  error: string;
  onBack: () => void;
}

export function MiembroDetailError({ error, onBack }: MiembroDetailErrorProps) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardContent className="p-6 text-center">
          <div className="text-red-500 mb-4">
            <FileText className="w-12 h-12 mx-auto" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={onBack} variant="outline">
            Volver
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
