const endpoint = "/api/portal/checklist-publication";
const demoKey = "m2d-demo-cl02-published";

export async function checklistPublication(client, published) {
  if (!client) {
    if (published !== undefined) localStorage.setItem(demoKey, String(published));
    return localStorage.getItem(demoKey) !== "false";
  }
  const request = {};
  if (published !== undefined) {
    const { data: { session } } = await client.auth.getSession();
    if (!session) throw new Error("Sign in as an administrator.");
    request.method = "POST";
    request.headers = { Authorization: "Bearer " + session.access_token, "Content-Type": "application/json" };
    request.body = JSON.stringify({ published });
  }
  const response = await fetch(endpoint, request);
  const result = await response.json().catch(() => ({}));
  if (!response.ok || typeof result.published !== "boolean") {
    throw new Error(result.error || "CL-02 publication could not be checked.");
  }
  return result.published;
}

export async function mountChecklistPublication(root, client) {
  const heading = document.createElement("h1");
  heading.textContent = "Publish CL-02";
  const card = document.createElement("section");
  card.className = "card form";
  const explanation = document.createElement("p");
  explanation.textContent = "Control whether clients can open the CL-02 downloads from their portal.";
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  const action = document.createElement("button");
  action.type = "button";
  action.className = "btn primary";
  card.append(explanation, status, action);
  root.replaceChildren(heading, card);
  let current;

  async function update(next) {
    action.disabled = true;
    status.textContent = next === undefined ? "Checking publication…" : "Saving publication…";
    try {
      current = await checklistPublication(client, next);
      status.textContent = current ? "Published to the client portal." : "Hidden from the client portal.";
      action.textContent = current ? "Unpublish" : "Publish";
    } catch (error) {
      status.textContent = error.message;
      action.textContent = current === undefined ? "Retry" : current ? "Unpublish" : "Publish";
    } finally {
      action.disabled = false;
    }
  }

  action.addEventListener("click", () => update(current === undefined ? undefined : !current));
  await update();
}
