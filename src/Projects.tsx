import { useState } from "react";
import { pageSize, type View, type Change } from "./view";
export function Projects({
  view,
  change,
  busy,
  go,
}: {
  view: View;
  change: Change;
  busy: boolean;
  go: (offset: number) => void;
}) {
  const [title, setTitle] = useState(""),
    [edit, setEdit] = useState(""),
    [draft, setDraft] = useState(""),
    [remove, setRemove] = useState(""),
    [pending, setPending] = useState(""),
    [notice, setNotice] = useState("");
  const write = view.me.role === "tenant_admin";
  async function save(action: string, path: string, method: string, success: string, body?: unknown) {
    setPending(action);
    setNotice("");
    try {
      const saved = await change(path, method, body);
      if (saved) setNotice(success);
      return saved;
    } finally {
      setPending("");
    }
  }
  if (!view.me.features.includes("projects"))
    return (
      <section>
        <h2>Projects</h2>
        <p className="empty">
          Projects is disabled on the {view.me.planName} plan. A Super Admin can
          enable access in subscription settings.
        </p>
      </section>
    );
  return (
    <section className="project-panel" aria-label="Workspace projects">
      {!write && <p className="project-access">Read only</p>}
      {write && (
        <form
          className="inline project-create"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await save("create", "/projects", "POST", "Project added.", { title: title.trim() })) setTitle("");
          }}
        >
          <label>
            Project title
            <input
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <button className="primary" disabled={busy || !title.trim()}>
            {pending === "create" ? "Adding…" : "Add project"}
          </button>
        </form>
      )}
      <p className="project-feedback" role="status">{notice}</p>
      {!view.projects.length && (
        <div className="empty project-empty">
          <h2>No projects yet</h2>
          <p>{write ? "Add a project above to get started." : "Projects will appear here when a workspace admin adds them."}</p>
        </div>
      )}
      {view.projects.map((p) => (
        <div className="row project" key={p.id}>
          {edit === p.id ? (
            <form
              className="inline"
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await save(p.id, "/projects/" + p.id, "PATCH", "Project renamed.", { title: draft.trim() })
                )
                  setEdit("");
              }}
            >
              <label>
                New title
                <input
                  autoFocus
                  required
                  maxLength={120}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
              </label>
              <button className="quiet" disabled={busy || !draft.trim()}>
                {pending === p.id ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                className="text"
                onClick={() => setEdit("")}
              >
                Cancel
              </button>
            </form>
          ) : (
            <>
              <div>
                <strong>{p.title}</strong>
                <small>
                  Updated{" "}
                  {new Date(p.updatedAt).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </small>
              </div>
              {write && (
                <div className="actions">
                  {remove === p.id ? (
                    <>
                      <button
                        className="danger"
                        disabled={busy}
                        onClick={async () => {
                          if (await save(p.id, "/projects/" + p.id, "DELETE", "Project deleted."))
                            setRemove("");
                        }}
                      >
                        {pending === p.id ? "Deleting…" : "Confirm delete"}
                      </button>
                      <button className="text" onClick={() => setRemove("")}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="text"
                        disabled={busy}
                        onClick={() => {
                          setEdit(p.id);
                          setDraft(p.title);
                          setRemove("");
                        }}
                      >
                        Rename
                      </button>
                      <button
                        className="text"
                        disabled={busy}
                        onClick={() => setRemove(p.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      ))}
      {(view.offset > 0 || view.more) && (
        <nav aria-label="Project pages">
          <button
            className="quiet"
            disabled={busy || view.offset === 0}
            onClick={() => go(Math.max(0, view.offset - pageSize))}
          >
            Previous
          </button>
          <span>Page {view.offset / pageSize + 1}</span>
          <button
            className="quiet"
            disabled={busy || !view.more}
            onClick={() => go(view.offset + pageSize)}
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}
