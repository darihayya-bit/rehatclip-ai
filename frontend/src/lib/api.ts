import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// ----- Projects -----
export async function fetchProjects() {
  const { data } = await api.get("/api/projects");
  return data;
}

export async function fetchProject(id: string) {
  const { data } = await api.get(`/api/projects/${id}`);
  return data;
}

export async function deleteProject(id: string) {
  const { data } = await api.delete(`/api/projects/${id}`);
  return data;
}

// ----- Upload -----
export async function uploadVideo(file: File, onProgress?: (pct: number) => void) {
  const formData = new FormData();
  formData.append("video", file);
  const { data } = await api.post("/api/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });
  return data;
}

export async function uploadYouTubeUrl(url: string) {
  const { data } = await api.post("/api/upload/url", { url });
  return data;
}

// ----- Clips -----
export async function fetchClips(projectId: string) {
  const { data } = await api.get(`/api/clips/${projectId}`);
  return data;
}

export function getClipDownloadUrl(clipId: string) {
  return `${API_BASE}/api/clips/${clipId}/download`;
}

export function getVideoStreamUrl(projectId: string) {
  return `${API_BASE}/api/projects/${projectId}/video`;
}

// ----- SSE Progress -----
export function subscribeProgress(
  projectId: string,
  onMessage: (data: { step: string; progress: number; message: string; status: string }) => void
) {
  const eventSource = new EventSource(`${API_BASE}/api/projects/${projectId}/progress`);

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch {
      // ignore parse errors
    }
  };

  eventSource.onerror = () => {
    eventSource.close();
  };

  return eventSource;
}

export default api;
