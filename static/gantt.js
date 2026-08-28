import { ganttLayout, projectPath, taskDependencyState } from "./data-store.js";

const escapeHtml = (value = "") => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const won = (value) => `₩${Number(value || 0).toLocaleString("ko-KR")}`;
const sectionHead = (name, description, count) => `<div class="section-head"><div><h2>${escapeHtml(name)}</h2><p>${escapeHtml(description)}</p></div>${count === undefined ? "" : `<span class="count">${count}건</span>`}</div>`;

function taskRow(task, projects) {
  const done = task.status === "DONE";
  const range = task.startAt && task.endAt ? `${task.startAt} — ${task.endAt}` : "일정 미정";
  return `<article class="row ${done ? "task-done" : ""}"><button class="task-toggle ${done ? "done" : ""}" data-task-toggle="${escapeHtml(task.id)}" aria-label="${done ? "미완료로 되돌리기" : "업무 완료하기"}" aria-pressed="${done}">${done ? "✓" : ""}</button><div class="row-main"><strong>${escapeHtml(task.title)}</strong><p>${escapeHtml(projectPath(projects, task.projectId))} · ${range}</p></div><span class="status">${done ? "완료" : "할 일"}</span></article>`;
}

export function renderGantt(tasks, projects) {
  const allTasks = Array.isArray(tasks) ? tasks : [];
  const allProjects = Array.isArray(projects) ? projects : [];
  const layout = ganttLayout(allTasks);
  const taskById = new Map(allTasks.map((task) => [task.id, task]));
  const positionByTaskId = new Map(layout.positions.map((position) => [position.taskId, position]));
  const scheduled = allTasks.filter((task) => positionByTaskId.has(task.id));
  const unscheduled = allTasks.filter((task) => !positionByTaskId.has(task.id));
  const phases = new Map();
  for (const task of scheduled) {
    const phase = task.phase || "미분류";
    if (!phases.has(phase)) phases.set(phase, []);
    phases.get(phase).push(task);
  }
  const taskRowHtml = (task) => {
    const position = positionByTaskId.get(task.id);
    const dependency = taskDependencyState(task, allTasks);
    const predecessorNames = (task.dependsOnTaskIds || []).map((id) => taskById.get(id)?.title).filter(Boolean);
    const state = task.status === "DONE" ? "done" : dependency.blocked ? "blocked" : "ready";
    const stateLabel = task.status === "DONE" ? "완료" : dependency.blocked ? "선행 업무 대기" : "진행 가능";
    const metadata = [`${task.startAt} — ${task.endAt}`, task.budget ? `예산 ${won(task.budget)}` : "예산 없음", task.kpi ? `KPI ${task.kpi}` : "KPI 미정"].join(" · ");
    return `<div class="gantt-row gantt-${state}"><div class="gantt-label"><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(projectPath(allProjects, task.projectId))}</small><span class="gantt-state">${stateLabel}</span><p class="gantt-meta">${escapeHtml(metadata)}</p>${predecessorNames.length ? `<p class="gantt-dependencies">선행: ${escapeHtml(predecessorNames.join(", "))}</p>` : ""}</div><div class="gantt-track" style="--gantt-columns:${layout.timeline.weekCount}"><span class="gantt-bar ${state}" style="--gantt-start:${position.startColumn};--gantt-span:${position.span}" aria-label="${escapeHtml(task.title)}, ${escapeHtml(metadata)}" title="${escapeHtml(metadata)}"></span></div></div>`;
  };
  const rows = [...phases].map(([phase, phaseTasks]) => `<div class="gantt-phase"><span class="gantt-phase-label">${escapeHtml(phase)}</span></div>${phaseTasks.map(taskRowHtml).join("")}`).join("");
  const headers = layout.weekStarts.map((week) => {
    const date = new Date(`${week}T12:00:00`);
    return `<span>${date.getMonth() + 1}/${date.getDate()}</span>`;
  }).join("");
  return `<section class="card gantt-card"><div class="section-head"><div><h2>업무 간트차트</h2><p>단계, 선행 업무, 예산과 KPI를 전체 일정의 주 단위로 표시합니다.</p></div><button class="secondary-action" data-gantt-add aria-label="업무 등록"><span class="secondary-action-icon" aria-hidden="true">＋</span><span class="secondary-action-label">업무 등록</span></button></div><div class="gantt-scroll"><div class="gantt-table"><div class="gantt-header"><div class="gantt-label">업무</div><div class="gantt-days" style="--gantt-columns:${layout.timeline.weekCount}">${headers}</div></div>${rows || '<div class="gantt-empty">기간이 등록된 업무가 없습니다.</div>'}</div></div>${unscheduled.length ? `<div class="unscheduled">${sectionHead("일정 미정 업무", "기간을 등록하면 간트차트에 표시됩니다.", unscheduled.length)}${unscheduled.map((task) => taskRow(task, allProjects)).join("")}</div>` : ""}</section>`;
}
