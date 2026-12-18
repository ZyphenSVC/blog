export const routes = {
  Users: { path: "/admin/users", permission: "users:read" },
  "Audit logs": { path: "/admin/audit-logs", permission: "audit_logs:read" },
} as const;

export const sessions = ["Valid", "Expired", "Missing"] as const;
export const roles = ["Auditor", "Admin"] as const;
type Role = typeof roles[number];
type Route = keyof typeof routes;
type Permission = typeof routes[Route]["permission"];

// Illustrative role assignments from the project write-up.
export const grants: Record<Role, Permission[]> = {
  Auditor: ["audit_logs:read"],
  Admin: ["users:read", "audit_logs:read"],
};

export type RequestCase = {
  route: Route;
  session: typeof sessions[number];
  roles: Role[];
  offline: boolean;
};

export const example: RequestCase = { route: "Users", session: "Valid", roles: ["Auditor"], offline: false };

export function evaluateRequest(input: RequestCase) {
  const { path, permission } = routes[input.route];
  const authenticated = input.session === "Valid";
  const lookup = authenticated && !input.offline;
  const sources = lookup ? input.roles.filter(role => grants[role].includes(permission)) : [];
  const status = !authenticated ? "401 Unauthorized"
    : !lookup ? "500 Internal Server Error"
    : sources.length === 0 ? "403 Forbidden" : "200 OK";
  const allowed = sources.length > 0;
  const steps = [
    {
      name: "Authenticate",
      passed: authenticated,
      detail: authenticated ? "The JWT identifies the caller." : `The token is ${input.session.toLowerCase()}. No identity reaches the API.`,
    },
    {
      name: "Load roles",
      passed: authenticated ? lookup : null,
      detail: !authenticated ? "No database query." : !lookup ? "The permission lookup failed. Access stays closed."
        : input.roles.length ? `Assigned in PostgreSQL · ${input.roles.join(" and ")}` : "No roles assigned.",
    },
    {
      name: "Check permission",
      passed: lookup ? allowed : null,
      detail: !lookup ? "No permission decision." : sources.length
        ? `${sources.join(" and ")} ${sources.length === 1 ? "grants" : "grant"} ${permission}.`
        : `No assigned role grants ${permission}.`,
    },
    {
      name: "Run handler",
      passed: allowed ? true : null,
      detail: allowed ? `Return the ${input.route.toLowerCase()} list.` : "The request stops before the handler.",
    },
  ];
  return { status, path, permission, allowed, steps };
}
