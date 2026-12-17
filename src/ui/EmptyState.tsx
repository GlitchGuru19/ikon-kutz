/**
 * EmptyState
 * Displays a placeholder message when there's no content to show (e.g., no appointments).
 * Provides visual feedback to users about why a section is empty.
 */

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
