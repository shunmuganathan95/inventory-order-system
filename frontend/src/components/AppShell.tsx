import type { ReactNode } from "react";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Operations</p>
          <strong>Inventory & Orders</strong>
        </div>
        <p className="topbar-note">Warehouse console</p>
      </header>
      <main>{children}</main>
    </div>
  );
}
