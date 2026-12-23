export function EmptyState({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="p-10 text-center">
      <p className="font-medium">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
