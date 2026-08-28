type ProjectNode = { id: string; name: string; parentProjectId?: string };

export function projectPath(projects: ProjectNode[], projectId: string) {
  const names: string[] = [];
  let current = projects.find((project) => project.id === projectId);
  const visited = new Set<string>();

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    names.unshift(current.name);
    current = current.parentProjectId
      ? projects.find((project) => project.id === current?.parentProjectId)
      : undefined;
  }

  return names.join(" › ") || "미분류";
}

