import { Button } from '@/shared/ui/button';

const DIAS_SEMANA_CHIPS: Array<{ value: number; label: string }> = [
  { value: 2, label: 'Martes' },
  { value: 4, label: 'Jueves' },
  { value: 6, label: 'Sábado' },
  { value: 0, label: 'Domingo' },
];

interface WeekdayFilterProps {
  selected: number[];
  onToggle: (day: number) => void;
}

export function WeekdayFilter({ selected, onToggle }: WeekdayFilterProps) {
  return (
    <div>
      <label className="text-xs text-gray-600 mb-1 block">
        Día de la semana
      </label>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filtrar por día de la semana"
      >
        {DIAS_SEMANA_CHIPS.map((dia) => {
          const active = selected.includes(dia.value);
          return (
            <Button
              key={dia.value}
              type="button"
              size="sm"
              variant={active ? 'default' : 'outline'}
              aria-pressed={active}
              onClick={() => onToggle(dia.value)}
              className={
                active
                  ? 'text-xs bg-blue-600 hover:bg-blue-700 text-white border-blue-600'
                  : 'text-xs bg-transparent'
              }
            >
              {dia.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
