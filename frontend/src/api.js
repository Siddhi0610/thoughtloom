const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options) {
  const response = await fetch(`${BASE_URL}${path}`, options);

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body.detail) message = body.detail;
    } catch {
      // response wasn't JSON, keep the default message
    }
    throw new Error(message);
  }

  return response.json();
}

export function uploadAudio(file) {
  const formData = new FormData();
  formData.append("file", file); // must be "file" to match the backend
  // Don't set Content-Type yourself; the browser adds the boundary
  return request("/upload", { method: "POST", body: formData });
}

export async function getThoughts() {
  const data = await request("/thoughts");
  return data.thoughts; // backend wraps the list as { thoughts: [...] }
}

export function getThought(id) {
  return request(`/thoughts/${id}`);
}