const collections = ["projects", "tasks", "outcomes", "expectedCash", "transactions"];

const clone = (value) => structuredClone(value);

export function mergeInitialData(saved, seed) {
  const merged = saved && typeof saved === "object" ? clone(saved) : clone(seed);
  for (const collection of collections) {
    if (!Array.isArray(merged[collection])) merged[collection] = [];
    for (const initialItem of seed[collection]) {
      const index = merged[collection].findIndex((item) => item.id === initialItem.id);
      if (index < 0) merged[collection].push(clone(initialItem));
      else merged[collection][index] = { ...merged[collection][index], ...clone(initialItem) };
    }
  }
  merged.projects = merged.projects.map((project) => ({
    ...project,
    type: ["REVENUE", "OPERATIONS"].includes(project.type) ? "BUSINESS" : project.type,
    includeInFinance: project.type === "BUSINESS" || ["REVENUE", "OPERATIONS"].includes(project.type),
  }));
  merged.tasks = merged.tasks.map((task) => ({
    ...task,
    startAt: task.startAt || null,
    endAt: task.endAt || task.dueAt || null,
    phase: task.phase || "미분류",
    dependsOnTaskIds: Array.isArray(task.dependsOnTaskIds) ? task.dependsOnTaskIds : [],
    budget: Number(task.budget) || 0,
    kpi: task.kpi || "",
  }));
  return merged;
}

export function validateCompanyData(value) {
  if (!value || typeof value !== "object") return { ok: false, message: "백업 파일 형식이 올바르지 않습니다." };
  for (const collection of collections) {
    if (!Array.isArray(value[collection])) return { ok: false, message: `백업 파일에 ${collection} 항목이 없습니다.` };
  }
  const required = {
    projects: ["id", "name", "type"], tasks: ["id", "projectId", "title", "status"],
    outcomes: ["id", "projectId", "title", "date"], expectedCash: ["id", "projectId", "title", "direction", "amount", "date"],
    transactions: ["id", "projectId", "title", "direction", "amount", "date"],
  };
  for (const collection of collections) {
    for (const item of value[collection]) {
      if (!item || typeof item !== "object" || required[collection].some((field) => item[field] === undefined)) {
        return { ok: false, message: `${collection} 항목에 필수 정보가 없습니다.` };
      }
    }
  }
  return { ok: true };
}

export function toggleTask(data, taskId) {
  return {
    ...data,
    tasks: data.tasks.map((task) => task.id === taskId
      ? { ...task, status: task.status === "DONE" ? "TODO" : "DONE" }
      : task),
  };
}

export function validateTaskRange(startAt, endAt) {
  if (!startAt || !endAt) return { ok: false, message: "시작일과 종료일을 모두 선택하세요." };
  if (endAt < startAt) return { ok: false, message: "종료일은 시작일보다 빠를 수 없습니다." };
  return { ok: true };
}

export function ganttTimeline(tasks) {
  const scheduled = (Array.isArray(tasks) ? tasks : [])
    .filter((task) => task?.startAt && task?.endAt && task.startAt <= task.endAt)
    .sort((left, right) => left.startAt.localeCompare(right.startAt));
  if (!scheduled.length) return { startAt: null, endAt: null, weekCount: 0 };
  const startAt = scheduled[0].startAt;
  const endAt = scheduled.reduce((latest, task) => task.endAt > latest ? task.endAt : latest, scheduled[0].endAt);
  const dayMs = 86400000;
  const dayCount = Math.round((new Date(`${endAt}T12:00:00`) - new Date(`${startAt}T12:00:00`)) / dayMs) + 1;
  return { startAt, endAt, weekCount: Math.ceil(dayCount / 7) };
}

export function ganttLayout(tasks) {
  const timeline = ganttTimeline(tasks);
  if (!timeline.weekCount) return { timeline, weekStarts: [], positions: [] };
  const dayMs = 86400000;
  const start = new Date(`${timeline.startAt}T12:00:00`);
  const weekStarts = Array.from({ length: timeline.weekCount }, (_, index) => {
    const week = new Date(start);
    week.setDate(start.getDate() + index * 7);
    return `${week.getFullYear()}-${String(week.getMonth() + 1).padStart(2, "0")}-${String(week.getDate()).padStart(2, "0")}`;
  });
  const positions = (Array.isArray(tasks) ? tasks : [])
    .filter((task) => task?.startAt && task?.endAt && task.startAt <= task.endAt)
    .map((task) => {
      const taskStart = new Date(`${task.startAt}T12:00:00`);
      const taskEnd = new Date(`${task.endAt}T12:00:00`);
      const startColumn = Math.max(1, Math.floor((taskStart - start) / dayMs / 7) + 1);
      const endColumn = Math.min(timeline.weekCount, Math.floor((taskEnd - start) / dayMs / 7) + 1);
      return { taskId: task.id, startColumn, endColumn, span: Math.max(1, endColumn - startColumn + 1) };
    });
  return { timeline, weekStarts, positions };
}

export function validateTaskDependencies(taskId, dependencyIds, tasks) {
  const ids = Array.isArray(dependencyIds) ? dependencyIds : [];
  if (ids.includes(taskId)) return { ok: false, message: "업무는 자기 자신을 선행 업무로 지정할 수 없습니다." };
  const taskIds = new Set((Array.isArray(tasks) ? tasks : []).map((task) => task.id));
  const missingId = ids.find((dependencyId) => !taskIds.has(dependencyId));
  if (missingId) return { ok: false, message: `선행 업무를 찾을 수 없습니다: ${missingId}` };
  return { ok: true };
}

export function taskDependencyState(task, tasks) {
  const taskById = new Map((Array.isArray(tasks) ? tasks : []).map((item) => [item.id, item]));
  const predecessorIds = Array.isArray(task?.dependsOnTaskIds) ? task.dependsOnTaskIds : [];
  const incompletePredecessorTitles = predecessorIds
    .map((predecessorId) => taskById.get(predecessorId))
    .filter((predecessor) => predecessor && predecessor.status !== "DONE")
    .map((predecessor) => predecessor.title);
  return {
    blocked: task?.status !== "DONE" && incompletePredecessorTitles.length > 0,
    incompletePredecessorTitles,
  };
}

export function validateProjectTaskBudget(projectId, nextBudget, tasks, projects) {
  const project = (Array.isArray(projects) ? projects : []).find((item) => item.id === projectId);
  const taskBudget = (Array.isArray(tasks) ? tasks : [])
    .filter((task) => task.projectId === projectId)
    .reduce((total, task) => total + (Number(task.budget) || 0), 0);
  const totalBudget = taskBudget + (Number(nextBudget) || 0);
  const configuredCap = Number(project?.marketingBudgetCap);
  const cap = Number.isFinite(configuredCap) ? Math.min(configuredCap, 3_000_000) : 3_000_000;
  if (totalBudget > cap) {
    return { ok: false, totalBudget, cap, message: `업무 예산이 마케팅 예산 상한을 초과합니다. (${totalBudget}원 / ${cap}원)` };
  }
  return { ok: true, totalBudget, cap };
}

export function projectPath(projects, projectId) {
  const names = [];
  const visited = new Set();
  let current = projects.find((project) => project.id === projectId);
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    names.unshift(current.name);
    current = current.parentProjectId
      ? projects.find((project) => project.id === current.parentProjectId)
      : undefined;
  }
  return names.join(" › ") || "미분류";
}
