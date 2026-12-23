export function DashboardLayout({ children }: { children?: React.ReactNode }) {
  return <div className="min-h-screen bg-muted text-foreground md:grid md:grid-cols-[15rem_1fr]">{children}</div>;
}

export function DashboardSidebar({ children }: { children?: React.ReactNode }) {
  return <aside className="bg-sidebar text-sidebar-foreground md:min-h-screen">{children}</aside>;
}

export function DashboardContent({ children }: { children?: React.ReactNode }) {
  return <div className="min-w-0">{children}</div>;
}

export function DashboardHeader({ children }: { children?: React.ReactNode }) {
  return <header className="flex h-16 items-center justify-between border-b bg-background px-5 lg:px-8">{children}</header>;
}

export function DashboardResourceLayout({ children }: { children?: React.ReactNode }) {
  return <main className="space-y-6 p-5 lg:p-8">{children}</main>;
}

export function DashboardResourceHeading({ children }: { children?: React.ReactNode }) {
  return <section>{children}</section>;
}
