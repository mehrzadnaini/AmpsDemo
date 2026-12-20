// Read-only: finds issues by their reporter and assignee, so the flow works on any seeded database.
function signIn(email, password) {
  const response = http.post(`${API_URL}/api/v1/auth/login`, {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw new Error(`Sign-in as ${email} failed: ${response.status}`);
  return json(response.body);
}

function get(path, token) {
  const response = http.get(`${API_URL}/api/v1${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return { status: response.status, body: response.ok ? json(response.body) : null };
}

function findIssue(listPath, token, matches) {
  const items = get(listPath, token).body.items;
  for (const item of items) {
    const details = get(`/issues/${item.id}`, token).body;
    if (matches(details)) return item.id;
  }
  throw new Error(`No matching issue in ${listPath}`);
}

const technician = signIn("technician1@amps.dev", "technician1");
const admin = signIn("admin1@amps.dev", "admin1");
const technicianId = technician.user.id;
const isTechnicians = (person) => person != null && person.id === technicianId;

output.assignedOnlyId = findIssue("/issues?scope=Assigned&limit=100", technician.access_token,
  (details) => !isTechnicians(details.reported_by));

output.hiddenId = findIssue("/issues?limit=100", admin.access_token,
  (details) => !isTechnicians(details.reported_by) && !isTechnicians(details.issue.assigned_to));
