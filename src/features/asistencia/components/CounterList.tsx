'use client';

import { type CounterData } from '../types';
import { CounterCard } from './CounterCard';

interface CounterListProps {
  counters: CounterData[];
  editingCounter: string | null;
  tempValue: string;
  onEdit: (key: string, value: number) => void;
  onSaveEdit: () => void;
  onTempValueChange: (value: string) => void;
  onOpenDialog: (categoria: string) => void;
}

export function CounterList({ counters, ...cardProps }: CounterListProps) {
  return (
    <div className="space-y-3 sm:space-y-4">
      {counters.map((counter) => (
        <CounterCard
          key={counter.key}
          counter={counter}
          {...cardProps}
          onIncrement={() => counter.setter(counter.value + 1)}
          onDecrement={() => counter.setter(Math.max(0, counter.value - 1))}
        />
      ))}
    </div>
  );
}
