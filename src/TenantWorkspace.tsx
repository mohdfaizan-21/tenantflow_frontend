import { Brand, DocsLink } from "./chrome";
import { AdminLayout, LoadFailure } from "./AdminLayout";
import { TenantDashboard } from "./Dashboards";
import { workspaceModules } from "./modules";
import type { ModuleKey } from "./modules";
import { Projects } from "./Projects";
import { ModulePanel } from "./ModulePanel";
import { Tabs, TabPanel } from "./Tabs";
import type { Change, View } from "./view";
import "./tenant.css";

export type WorkspaceTab = "dashboard" | ModuleKey;

export function TenantWorkspace({
  view,
  error,
  loadError,
  loading,
  busy,
  pendingModule,
  change,
  select,
  go,
  refresh,
  exit,
}: {
  view: View | null;
  error: string;
  loadError: string;
  loading: boolean;
  busy: boolean;
  pendingModule: WorkspaceTab | null;
  change: Change;
  select: (key: WorkspaceTab) => void;
  go: (offset: number) => void;
  refresh: () => void;
  exit: () => void;
}) {
  const { available, locked } = view
    ? workspaceModules(view.me)
    : { available: [], locked: [] };
  const current = pendingModule ?? (view?.report ? "dashboard" : view?.module);
  const modulePanels = view && (
    <>
      {available.map(({ key, label }) => (
        <TabPanel
          key={key}
          id="workspace"
          tab={key}
          active={key === current}
          busy={loading || busy}
        >
          {pendingModule ? loading && (
            <p className="tenant-loading" role="status">
              Loading {label.toLowerCase()}…
            </p>
          ) : key === "projects" ? (
            <Projects
              view={view}
              change={change}
              busy={busy || loading || Boolean(loadError)}
              go={go}
            />
          ) : (
            <ModulePanel
              module={key}
              view={view}
              change={change}
              busy={busy || loading || Boolean(loadError)}
              go={go}
            />
          )}
        </TabPanel>
      ))}
    </>
  );
  const lockedModules = view && locked.length > 0 && (
    <details className="tenant-locked">
      <summary>
        Modules unavailable on {view.me.planName} ({locked.length})
      </summary>
      <ul>
        {locked.map(({ key, label }) => (
          <li key={key}>{label}</li>
        ))}
      </ul>
    </details>
  );

  if (view) {
    const admin = view.me.role === "tenant_admin";
    const items = admin
      ? [{ key: "dashboard" as const, label: "Dashboard" }, ...available]
      : available;
    const activeTab = current ?? (admin ? "dashboard" : null);
    const label =
      items.find(({ key }) => key === activeTab)?.label ?? "Overview";
    return (
      <AdminLayout
        scope={view.me.tenantName ?? "Workspace"}
        role={admin ? "Tenant Admin" : "Tenant User"}
        dashboard={activeTab === "dashboard"}
        loadError={loadError}
        email={view.me.email}
        page={label}
        title={
          activeTab === "dashboard"
            ? (view.me.tenantName ?? "Workspace")
            : label
        }
        description={
          activeTab === "dashboard"
            ? view.me.planName + " plan · Workspace report"
            : view.me.planName + " plan"
        }
        navigation={activeTab && (
          <Tabs
            id="workspace"
            label="Workspace sections"
            current={activeTab}
            vertical
            select={select}
            disabled={busy}
            items={items.map(({ key, label }) => ({
              key,
              label: (
                <>
                  <span
                    className={
                      key === "dashboard"
                        ? "td-nav-icon td-icon-dashboard"
                        : "td-nav-icon td-icon-module"
                    }
                    aria-hidden="true"
                  />
                  {label}
                </>
              ),
            }))}
          />
        )}
        refresh={refresh}
        exit={exit}
        busy={busy}
        loading={loading}
      >
        {error && (
          <p className="td-error tenant-admin-error" role="alert">
            {error}
          </p>
        )}
        {admin && (
          <TabPanel
            id="workspace"
            tab="dashboard"
            active={activeTab === "dashboard"}
            busy={loading || busy}
          >
            {view.report ? (
              <TenantDashboard report={view.report} planName={view.me.planName} />
            ) : loading && (
              <p className="tenant-loading" role="status">
                Loading workspace report…
              </p>
            )}
          </TabPanel>
        )}
        {activeTab && activeTab !== "dashboard" && (!loadError || !pendingModule) ? (
          <div className="tenant-panels">{modulePanels}</div>
        ) : modulePanels}
        {!activeTab && (
          <section className="tenant-no-access">
            <h2>No modules available</h2>
            <p>Ask your Super Admin to review access for this plan.</p>
          </section>
        )}
        {lockedModules}
      </AdminLayout>
    );
  }
  return (
    <div className="tenant-console">
      <header className="tenant-header">
        <Brand />
        <div className="header-actions">
          <DocsLink />
          <button className="quiet" onClick={exit}>
            Switch account
          </button>
        </div>
      </header>
      <main className="tenant-main">
        <h1>Workspace</h1>
        {loadError && <LoadFailure error={loadError} retry={refresh} />}
        {loading && <p className="tenant-loading" role="status">Loading workspace…</p>}
      </main>
    </div>
  );
}
