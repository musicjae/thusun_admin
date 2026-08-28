const collections = ["projects", "tasks", "outcomes", "expectedCash", "transactions"];

const clone = (value) => structuredClone(value);
const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const SUCHAN_PROJECT_ID = "project-suchan";
const SUCHAN_HARD_BUDGET_CAP = 3_000_000;

function isIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function configuredBudgetCap(project) {
  if (!project || !hasOwn(project, "marketingBudgetCap") || project.marketingBudgetCap === null || project.marketingBudgetCap === "") return null;
  const cap = Number(project.marketingBudgetCap);
  return Number.isFinite(cap) && cap >= 0 ? cap : null;
}

function projectBudgetCap(projectId, projects) {
  const project = (Array.isArray(projects) ? projects : []).find((item) => item.id === projectId);
  const configuredCap = configuredBudgetCap(project);
  if (projectId === SUCHAN_PROJECT_ID) {
    return configuredCap === null ? SUCHAN_HARD_BUDGET_CAP : Math.min(configuredCap, SUCHAN_HARD_BUDGET_CAP);
  }
  return configuredCap;
}

export function mergeInitialData(saved, seed) {
  const merged = saved && typeof saved === "object" ? clone(saved) : clone(seed);
  for (const collection of collections) {
    if (!Array.isArray(merged[collection])) merged[collection] = [];
    for (const initialItem of seed[collection]) {
      const index = merged[collection].findIndex((item) => item.id === initialItem.id);
      if (index < 0) merged[collection].push(clone(initialItem));
      else {
        const savedItem = merged[collection][index];
        const mutableState = collection === "tasks" && hasOwn(savedItem, "status")
          ? { status: savedItem.status }
          : {};
        merged[collection][index] = { ...savedItem, ...clone(initialItem), ...mutableState };
      }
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

  const seenIds = new Set();
  for (const collection of collections) {
    for (const item of value[collection]) {
      if (typeof item.id !== "string" || !item.id.trim()) return { ok: false, message: `${collection} 항목의 ID가 없습니다.` };
      if (seenIds.has(item.id)) return { ok: false, message: `중복 ID가 있습니다: ${item.id}` };
      seenIds.add(item.id);
    }
  }

  const normalized = clone(value);
  for (const project of normalized.projects) {
    if (hasOwn(project, "marketingBudgetCap") && project.marketingBudgetCap !== null && project.marketingBudgetCap !== "") {
      const cap = Number(project.marketingBudgetCap);
      if (!Number.isFinite(cap) || cap < 0) return { ok: false, message: `프로젝트 예산 상한이 올바르지 않습니다: ${project.id}` };
      project.marketingBudgetCap = cap;
    }
  }

  const projectIds = new Set(normalized.projects.map((project) => project.id));
  for (const task of normalized.tasks) {
    if (!projectIds.has(task.projectId)) return { ok: false, message: `업무의 프로젝트를 찾을 수 없습니다: ${task.id}` };
    task.startAt = task.startAt || null;
    task.endAt = task.endAt || task.dueAt || null;
    if ((task.startAt && !isIsoDate(task.startAt)) || (task.endAt && !isIsoDate(task.endAt))) {
      return { ok: false, message: `업무 날짜가 올바르지 않습니다: ${task.id}` };
    }
    if (task.startAt && task.endAt && task.endAt < task.startAt) {
      return { ok: false, message: `업무 종료일은 시작일보다 빠를 수 없습니다: ${task.id}` };
    }
    const budget = task.budget === undefined || task.budget === null || task.budget === "" ? 0 : Number(task.budget);
    if (!Number.isFinite(budget) || budget < 0) return { ok: false, message: `업무 예산은 0원 이상의 유한한 숫자여야 합니다: ${task.id}` };
    task.budget = budget;
    task.phase = task.phase || "미분류";
    task.kpi = task.kpi || "";
    if (task.dependsOnTaskIds === undefined || task.dependsOnTaskIds === null) task.dependsOnTaskIds = [];
    if (!Array.isArray(task.dependsOnTaskIds)) return { ok: false, message: `선행 업무 목록이 올바르지 않습니다: ${task.id}` };
  }

  const taskById = new Map(normalized.tasks.map((task) => [task.id, task]));
  for (const task of normalized.tasks) {
    const dependencies = validateTaskDependencies(task.id, task.dependsOnTaskIds, normalized.tasks);
    if (!dependencies.ok) return dependencies;
    if (task.dependsOnTaskIds.some((dependencyId) => taskById.get(dependencyId)?.projectId !== task.projectId)) {
      return { ok: false, message: `선행 업무는 같은 프로젝트에 속해야 합니다: ${task.id}` };
    }
  }

  const visitState = new Map();
  const hasCycle = (taskId) => {
    if (visitState.get(taskId) === 1) return true;
    if (visitState.get(taskId) === 2) return false;
    visitState.set(taskId, 1);
    const cyclic = taskById.get(taskId).dependsOnTaskIds.some(hasCycle);
    visitState.set(taskId, 2);
    return cyclic;
  };
  if (normalized.tasks.some((task) => hasCycle(task.id))) {
    return { ok: false, message: "선행 업무에 순환 의존성이 있습니다." };
  }

  for (const project of normalized.projects) {
    const cap = projectBudgetCap(project.id, normalized.projects);
    if (cap === null) continue;
    const totalBudget = normalized.tasks
      .filter((task) => task.projectId === project.id)
      .reduce((total, task) => total + task.budget, 0);
    if (totalBudget > cap) {
      return { ok: false, message: `프로젝트 업무 예산이 상한을 초과합니다: ${project.id} (${totalBudget.toLocaleString("ko-KR")}원 / ${cap.toLocaleString("ko-KR")}원)` };
    }
  }

  return { ok: true, data: normalized };
}

export function prepareImportedData(value, seed) {
  const candidate = validateCompanyData(value);
  if (!candidate.ok) return candidate;
  return validateCompanyData(mergeInitialData(candidate.data, seed));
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
  if (!isIsoDate(startAt) || !isIsoDate(endAt)) return { ok: false, message: "시작일과 종료일을 올바르게 입력하세요." };
  if (endAt < startAt) return { ok: false, message: "종료일은 시작일보다 빠를 수 없습니다." };
  return { ok: true };
}

export function hasValidTaskSchedule(task) {
  return Boolean(task && isIsoDate(task.startAt) && isIsoDate(task.endAt) && task.startAt <= task.endAt);
}

export function ganttTimeline(tasks) {
  const scheduled = (Array.isArray(tasks) ? tasks : [])
    .filter(hasValidTaskSchedule)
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
    .filter(hasValidTaskSchedule)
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
  const proposedBudget = Number(nextBudget);
  if (!Number.isFinite(proposedBudget) || proposedBudget < 0) {
    return { ok: false, message: "예산은 0원 이상의 유한한 숫자여야 합니다." };
  }
  const taskBudget = (Array.isArray(tasks) ? tasks : [])
    .filter((task) => task.projectId === projectId)
    .reduce((total, task) => total + (Number(task.budget) || 0), 0);
  const totalBudget = taskBudget + proposedBudget;
  const cap = projectBudgetCap(projectId, projects);
  if (cap === null) return { ok: true, totalBudget, cap: null, remainingBudget: null };
  if (totalBudget > cap) {
    const remainingBudget = Math.max(0, cap - taskBudget);
    return {
      ok: false,
      totalBudget,
      cap,
      remainingBudget,
      message: `업무 예산이 마케팅 예산 상한을 초과합니다. (합계 ${totalBudget.toLocaleString("ko-KR")}원 / 상한 ${cap.toLocaleString("ko-KR")}원, 잔여 예산 ${remainingBudget.toLocaleString("ko-KR")}원)`,
    };
  }
  return { ok: true, totalBudget, cap, remainingBudget: cap - totalBudget };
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
