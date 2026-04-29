import { Router } from "express";
import type { ProjectData, ProcessingProgress } from "../types";

// In-memory store (replace with DB in production)
export const projectStore = new Map<string, ProjectData>();

// SSE clients per project
const sseClients = new Map<string, Set<any>>();

export function emitProgress(projectId: string, progress: ProcessingProgress) {
  const clients = sseClients.get(projectId);
  if (!clients) return;
  const data = JSON.stringify(progress);
  clients.forEach((res) => {
    res.write(`data: ${data}\n\n`);
  });
}

export const projectsRouter = Router();

// Get all projects
projectsRouter.get("/", (_req, res) => {
  const projects = Array.from(projectStore.values())
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ projects });
});

// Get single project
projectsRouter.get("/:id", (req, res) => {
  const project = projectStore.get(req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found" });
  res.json({ project });
});

// Delete project
projectsRouter.delete("/:id", (req, res) => {
  const existed = projectStore.delete(req.params.id);
  if (!existed) return res.status(404).json({ error: "Project not found" });
  res.json({ message: "Project deleted" });
});

// SSE progress stream
projectsRouter.get("/:id/progress", (req, res) => {
  const projectId = req.params.id;

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
  });

  // Register client
  if (!sseClients.has(projectId)) {
    sseClients.set(projectId, new Set());
  }
  sseClients.get(projectId)!.add(res);

  // Send initial status
  const project = projectStore.get(projectId);
  if (project) {
    res.write(`data: ${JSON.stringify({
      step: "init",
      progress: 0,
      message: `Project: ${project.title}`,
      status: project.status,
    })}\n\n`);
  }

  // Cleanup on disconnect
  req.on("close", () => {
    sseClients.get(projectId)?.delete(res);
    if (sseClients.get(projectId)?.size === 0) {
      sseClients.delete(projectId);
    }
  });
});

// Stream video file
projectsRouter.get("/:id/video", (req, res) => {
  const project = projectStore.get(req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found" });
  res.sendFile(project.originalPath);
});
