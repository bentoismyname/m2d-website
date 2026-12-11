export async function mountHomeowners(root, { client, project, invite }) {
  const form = document.createElement("form");
  form.className = "cl-actions";
  form.innerHTML = '<label class="fld">Homeowner email<input name="email" type="email" required maxlength="254"></label><button class="btn primary">Invite homeowner</button>';
  const title = document.createElement("h2");
  title.textContent = "Homeowner access";
  const primary = document.createElement("p");
  primary.textContent = "Primary project email: " + (project.clientEmail || "None");
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  const list = document.createElement("ul");
  list.className = "cl-files";
  root.replaceChildren(title, primary, form, status, list);

  async function refresh() {
    const { data, error } = await client.from("portal_homeowners").select("email").eq("project_id", project.id).order("email");
    if (error) throw error;
    list.replaceChildren(...data.map(({ email }) => {
      const row = document.createElement("li");
      if (email === project.clientEmail.toLowerCase()) {
        row.textContent = email + " · Primary homeowner";
        return row;
      }
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn";
      remove.textContent = "Remove access";
      remove.onclick = async () => {
        if (!window.confirm("Remove project access for " + email + "?")) return;
        remove.disabled = true;
        try {
          const { error: failure } = await client.from("portal_homeowners").delete().eq("project_id", project.id).eq("email", email);
          if (failure) throw failure;
          await refresh();
          status.textContent = "Project access removed.";
        } catch (failure) {
          status.textContent = failure.message;
          remove.disabled = false;
        }
      };
      row.append(remove, email);
      return row;
    }));
  }

  form.onsubmit = async event => {
    event.preventDefault();
    const submit = form.querySelector("button");
    submit.disabled = true;
    status.textContent = "Sending invitation…";
    try {
      const result = await invite(new FormData(form).get("email"));
      status.textContent = result.message;
      form.reset();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      try { await refresh(); }
      catch (error) { status.textContent += " " + error.message; }
      submit.disabled = false;
    }
  };
  await refresh();
}
