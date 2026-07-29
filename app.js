/**
 * This file runs IN THE BROWSER (unlike server.js, which runs on
 * Node). It's plain JavaScript — no framework — talking directly to
 * your FastAPI backend using fetch(), which is the standard way
 * browser JS calls an API.
 *
 * Core pattern you'll reuse everywhere in this app:
 *   1. fetch(url) sends the request
 *   2. .json() parses the response body
 *   3. update the DOM (document.getElementById, .innerHTML, etc.)
 *      with whatever came back
 */

const API_BASE = "http://localhost:8000";

const groupsListEl = document.getElementById("groups-list");
const createGroupBtn = document.getElementById("create-group-btn");
const groupNameInput = document.getElementById("group-name-input");

// Fetch all workout groups from the API and render them.
async function loadGroups() {
  try {
    const res = await fetch(`${API_BASE}/workout-groups`);

    if (!res.ok) {
      groupsListEl.innerHTML = `<p class="empty-state">
        Couldn't load groups (${res.status}). Make sure you've created a
        dev user first — see the README.
      </p>`;
      return;
    }

    const groups = await res.json();

    if (groups.length === 0) {
      groupsListEl.innerHTML = `<p class="empty-state">No workout groups yet — create one above.</p>`;
      return;
    }

    // Build HTML for each group. Using .map().join("") is a common
    // JS pattern: transform an array of data into an array of HTML
    // strings, then glue them together into one block.
    groupsListEl.innerHTML = groups
      .map(
        (group) => `
        <div class="card">
          <div class="group-name">${escapeHtml(group.name)}</div>
        </div>
      `
      )
      .join("");
  } catch (err) {
    // This branch fires if the FastAPI server isn't running at all
    // (network error), as opposed to the server responding with an
    // error status, which is handled above.
    groupsListEl.innerHTML = `<p class="empty-state">
      Can't reach the API at ${API_BASE}. Is it running?
    </p>`;
    console.error(err);
  }
}

// Handle the "Create Group" button.
createGroupBtn.addEventListener("click", async () => {
  const name = groupNameInput.value.trim();
  if (!name) return;

  try {
    const res = await fetch(`${API_BASE}/workout-groups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });

    if (!res.ok) {
      alert(`Failed to create group (${res.status}). Did you create a dev user first?`);
      return;
    }

    groupNameInput.value = "";
    loadGroups(); // refresh the list to include the new group
  } catch (err) {
    alert("Can't reach the API. Is it running on port 8000?");
    console.error(err);
  }
});

// Basic escaping so a group named e.g. "<script>" can't inject HTML.
// Worth knowing this exists even in a learning project.
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

loadGroups();
