import { UsuarioBadges } from '@/features/ujieres/components/UsuarioBadges';
import type { Ujier } from '@/features/ujieres/lib/types';
import { Button } from '@/shared/ui/button';
import { Card, CardHeader, CardTitle } from '@/shared/ui/card';
import { ArrowLeft, Crown, User, UserCog } from 'lucide-react';

const getRoleIcon = (rol: string) => {
  switch (rol) {
    case 'admin':
      return <Crown className="w-6 h-6 text-red-600" />;
    case 'directiva':
      return <UserCog className="w-6 h-6 text-blue-600" />;
    default:
      return <User className="w-6 h-6 text-green-600" />;
  }
};

export function UsuarioDetailHeader({
  ujier,
  onBack,
}: {
  ujier: Ujier;
  onBack: () => void;
}) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="px-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div className="flex items-center gap-3">
            {getRoleIcon(ujier.rol)}
            <div>
              <CardTitle className="text-lg sm:text-xl font-bold text-gray-900">
                {ujier.nombre}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <UsuarioBadges rol={ujier.rol} activo={ujier.activo} />
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
