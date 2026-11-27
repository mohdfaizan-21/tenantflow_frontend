import type { ReactNode } from "react";
import { Brand, DocsLink } from "./chrome";
import "./platform.css";

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function AdminLayout({
  scope,
  role,
  email,
  navigation,
  page,
  title,
  description,
  action,
  dashboard = false,
  loadError,
  busy,
  loading,
  refresh,
  exit,
  children,
}: {
  scope: string;
  role: "Super Admin" | "Tenant Admin" | "Tenant User";
  email: string;
  navigation: ReactNode;
  page: string;
  title: string;
  description: string;
  action?: ReactNode;
  dashboard?: boolean;
  loadError?: string;
  busy: boolean;
  loading: boolean;
  refresh: () => void;
  exit: () => void;
  children: ReactNode;
}) {
  return (
    <div className="td-admin">
      <aside className="td-sidebar">
        <div className="td-brand">
          <Brand />
          <span>{scope}</span>
        </div>
        {navigation}
        <div className="td-sidebar-end">
          <DocsLink />
          <div className="td-account">
            <span className="td-avatar" aria-hidden="true">
              {initials(role)}
            </span>
            <div>
              <strong>{role}</strong>
              <small>{email}</small>
            </div>
          </div>
          <button className="td-exit" onClick={exit}>
            Switch account <span aria-hidden="true">↗</span>
          </button>
        </div>
      </aside>
      <main className="td-main">
        <div className="td-topline">
          <span>
            {scope}{" "}
            <span className="td-slash" aria-hidden="true">
              /
            </span>{" "}
            <strong>{page}</strong>
          </span>
          <button
            className="td-button td-secondary"
            disabled={busy || loading}
            onClick={refresh}
          >
            <span aria-hidden="true">↻ </span>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
        <header className={dashboard ? "td-hero" : "td-page-heading"}>
          {dashboard && <div className="td-hero-pattern" aria-hidden="true" />}
          <div className="td-heading-content">
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          {action}
        </header>
        {loadError && <LoadFailure error={loadError} retry={refresh} />}
        {children}
      </main>
    </div>
  );
}

export function LoadFailure({ error, retry }: { error: string; retry: () => void }) {
  return (
    <div className="td-load-failure">
      <p role="alert">{error}</p>
      <button className="quiet" onClick={retry}>Try again</button>
    </div>
  );
}
