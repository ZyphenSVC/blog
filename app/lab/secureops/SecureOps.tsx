"use client";

import Link from "next/link";
import { useState } from "react";
import { evaluateRequest, example, grants, roles, sessions, type RequestCase } from "@/lib/lab/secureops";
import { Introduction, Options } from "../Controls";

type Entry = { id: number; path: string; status: string; roles: string; session: string };

export function SecureOps() {
  const [input, setInput] = useState(example);
  const [history, setHistory] = useState<Entry[]>([]);
  const { status, allowed, path, steps, permission } = evaluateRequest(input);

  function update(change: Partial<RequestCase>) {
    setInput({ ...input, ...change });
  }

  function record() {
    const entry = {
      path, status, roles: input.roles.join(" + ") || "No roles",
      session: input.session, id: (history[0]?.id ?? 0) + 1,
    };
    setHistory([entry, ...history].slice(0, 5));
  }

  return (
    <>
      <Introduction title="SecureOps" reset={() => { setInput(example); setHistory([]); }}>
        Can an auditor read the audit log and still be denied the user list? Change one part of a simulated request and follow the decision.
      </Introduction>
      <section className="lab-panel lab-split access-panel" aria-label="Permission simulator">
        <div className="lab-controls">
          <Options label="Protected resource" choices={["Users", "Audit logs"] as const}
            value={input.route} onChange={route => update({ route })} />
          <Options label="Access token" choices={sessions}
            value={input.session} onChange={session => update({ session })} />
          <fieldset className="access-roles">
            <legend>Assigned roles</legend>
            {roles.map(role => {
              const checked = input.roles.includes(role);
              return (
                <label key={role}>
                  <input type="checkbox" checked={checked} onChange={() => update({
                    roles: checked ? input.roles.filter(item => item !== role) : [...input.roles, role],
                  })} />
                  <span>{role}<small>{grants[role].join(" · ")}</small></span>
                </label>
              );
            })}
          </fieldset>
          <label className="access-outage">
            <input type="checkbox" checked={input.offline} onChange={e => update({ offline: e.target.checked })} />
            Simulate a database outage
          </label>
        </div>
        <div className="access-trace" aria-live="polite">
          <div className="access-request"><span>GET</span> {path}</div>
          <ol>
            {steps.map(({ name, passed, detail }) => (
              <li key={name} data-state={passed === null ? "skip" : passed ? "pass" : "stop"}>
                <span className="access-node" aria-hidden="true">{passed === null ? "–" : passed ? "✓" : "×"}</span>
                <div>
                  <strong>{name}</strong>
                  <span className="sr-only"> {passed === null ? "Skipped" : passed ? "Passed" : "Failed"}</span>
                  <p>{detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="access-verdict">
            <div><strong data-allowed={allowed}>{status}</strong><p>Requires <code>{permission}</code></p></div>
            <button className="lab-action" type="button" onClick={record}>Record decision</button>
          </div>
        </div>
      </section>
      <section className="lab-section">
        <h3>Decision history</h3>
        <p>Record a decision, switch resources and compare the results. The last five examples stay in this tab until you reset or leave. This demo never sends a request to the API.</p>
        <ol className="access-history" aria-live="polite">
          {history.map(entry => (
            <li key={entry.id}>
              <span>#{entry.id}</span>
              <span>{entry.roles} · {entry.session} token</span>
              <code>{entry.path}</code>
              <strong data-allowed={entry.status === "200 OK"}>{entry.status}</strong>
            </li>
          ))}
        </ol>
      </section>
      <section className="lab-note">
        <h3>Inside the Go API</h3>
        <p>I built SecureOps as a proof of concept with a Go service, PostgreSQL and migrations running under Docker Compose.
          During login, the service checks the password against a bcrypt hash and issues a signed token. Middleware verifies the token on protected requests and passes the user ID to the permission check.</p>
        <p>The two role examples above illustrate the model. Each route names an action. A database query follows the caller’s role assignments to find a grant for that action.</p>
        <ol className="access-schema" aria-label="Authorization tables">
          {["users", "user_roles", "roles", "role_permissions", "permissions"].map(name => <li key={name}>{name}</li>)}
        </ol>
        <h3>Why look up permissions on each request?</h3>
        <p>Try granting Admin, then remove it while keeping the same valid token. Reading the current grants costs a database query, but the next request sees a role change immediately.
          A failed lookup stops the request. A successful lookup without a matching grant returns 403.</p>
        <p>The project logs events such as login and admin access. The decision history illustrates what I’d want to compare without storing passwords or raw tokens.
          A resource-specific endpoint would also need to check which records that caller can see.</p>
        <div className="lab-links">
          <Link href="/blog/2026/05/29">Read the RBAC walkthrough →</Link>
          <a href="https://github.com/ZyphenSVC/SecureOps">SecureOps on GitHub ↗</a>
        </div>
      </section>
    </>
  );
}
