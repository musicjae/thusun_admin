import { validateTaskDependencies } from "./data-store.js";

const escapeHtml = (value = "") => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));

export function taskProjectOptions(projects, selectedProjectId, projectPath) {
  return projects.map((project) => `<option value="${escapeHtml(project.id)}" ${project.id === selectedProjectId ? "selected" : ""}>${escapeHtml(projectPath(projects, project.id))}</option>`).join("");
}

export function taskPhaseOptions(tasks) {
  const phases = [...new Set(["미분류", ...tasks.map((task) => task.phase).filter(Boolean)])];
  return phases.map((phase) => `<option value="${escapeHtml(phase)}">${escapeHtml(phase)}</option>`).join("");
}

export function taskPredecessorOptions(tasks, projectId) {
  return tasks.filter((task) => task.projectId === projectId).map((task) => `<option value="${escapeHtml(task.id)}">${escapeHtml(task.title)}</option>`).join("");
}

export function refreshTaskPredecessorOptions(form, projectId, tasks) {
  const predecessorSelect = form.elements.namedItem("dependsOnTaskIds");
  if (predecessorSelect) predecessorSelect.innerHTML = taskPredecessorOptions(tasks, projectId);
}

export function validateTaskPredecessors(taskId, projectId, dependencyIds, tasks) {
  const dependencies = validateTaskDependencies(taskId, dependencyIds, tasks);
  if (!dependencies.ok) return dependencies;
  if (dependencyIds.some((dependencyId) => tasks.find((task) => task.id === dependencyId)?.projectId !== projectId)) {
    return { ok: false, message: "선행 업무는 같은 프로젝트에서만 선택할 수 있습니다." };
  }
  return { ok: true };
}
