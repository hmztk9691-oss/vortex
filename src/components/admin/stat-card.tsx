import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string;
  change: number;
  positive: boolean;
  delay?: number;
}

export function StatCard({ label, value, change, positive, delay = 0 }: StatCardProps) {
  return (
    <div
      className="glass rounded-xl p-5 animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="text-xs text-vortex-muted mb-2">{label}</div>
      <div className="font-display font-black text-2xl text-white mb-2">
        {value}
      </div>
      <div className="flex items-center gap-1.5 text-xs">
        {positive ? (
          <TrendingUp className="h-3.5 w-3.5 text-vortex-red" />
        ) : (
          <TrendingDown className="h-3.5 w-3.5 text-vortex-muted" />
        )}
        <span className={positive ? 'text-vortex-red' : 'text-vortex-muted'}>
          {positive ? '+' : ''}
          {change}%
        </span>
      </div>
    </div>
  );
}
