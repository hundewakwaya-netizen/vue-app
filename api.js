// API helper functions for GET, POST, and PUT requests to backend
// Used throughout the Vue app for connecting to the Express.js server
// Set this to your real backend later, e.g. "https://your-app.onrender.com"
export const API_BASE = "https://cst3144-backend-g6u1.onrender.com";


// GET /lessons
export function getLessons() {
  if (!API_BASE) {
    // No backend yet: force a failure so app uses sample data
    return Promise.reject(new Error("No API_BASE configured"));
  }
  return fetch(API_BASE + "/lessons").then(res => {
    if (!res.ok) throw new Error("Network error");
    return res.json();
  });
}

// POST /orders
export function postOrder(payload) {
  if (!API_BASE) {
    return Promise.reject(new Error("No API_BASE configured"));
  }
  return fetch(API_BASE + "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).then(res => {
    if (!res.ok) throw new Error("POST failed");
    return res.json();
  });
}

// PUT /lessons/:id
export function putLesson(id, update) {
  if (!API_BASE) {
    return Promise.reject(new Error("No API_BASE configured"));
  }
  return fetch(API_BASE + "/lessons/" + id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(update)
  }).then(res => {
    if (!res.ok) throw new Error("PUT failed");
    return res.json();
  });
}
