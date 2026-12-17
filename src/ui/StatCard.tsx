/**
 * StatCard
 * Displays a single statistic with label, value, and optional helper text.
 * Used in dashboards and hero sections to show key metrics like available slots or services.
 */

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
}

export function StatCard({ label, value, helper }: StatCardProps) {
  return (
    <div className="card stat-card">
      <p>{label}</p>
      <h3>{value}</h3>
      {helper ? <small>{helper}</small> : null}
    </div>
  );
}
