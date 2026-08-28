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
