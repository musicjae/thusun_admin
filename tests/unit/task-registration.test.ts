import { describe, expect, it } from "vitest";
import { refreshTaskPredecessorOptions, taskPhaseOptions, validateTaskPredecessors } from "../../static/task-form.js";

const tasks = [
  { id: "suchan-a", projectId: "suchan", title: "수찬 선행 업무" },
  { id: "other-a", projectId: "other", title: "다른 프로젝트 업무" },
];

describe("task registration form", () => {
  it("renders the default unclassified phase only once", () => {
    const html = taskPhaseOptions([{ phase: "미분류" }, { phase: "모집" }, { phase: "모집" }]);

    expect(html.match(/value="미분류"/g)).toHaveLength(1);
    expect(html.match(/value="모집"/g)).toHaveLength(1);
  });

  it("preserves entered task values while changing predecessor options for the selected project", () => {
    const predecessor = {
      options: [{ value: "suchan-a" }],
      set innerHTML(html: string) { this.options = [...html.matchAll(/value="([^"]+)"/g)].map(([, value]) => ({ value })); },
    };
    const controls = new Map(Object.entries({
      title: { value: "신규 업무" }, phase: { value: "모집" }, dependsOnTaskIds: predecessor,
      budget: { value: "120000" }, kpi: { value: "상담 10건" }, startAt: { value: "2026-09-01" }, endAt: { value: "2026-09-10" },
    }));
    const form = { elements: { namedItem: (name: string) => controls.get(name) } } as HTMLFormElement;

    refreshTaskPredecessorOptions(form, "other", tasks);

    expect((form.elements.namedItem("title") as HTMLInputElement).value).toBe("신규 업무");
    expect((form.elements.namedItem("phase") as HTMLSelectElement).value).toBe("모집");
    expect((form.elements.namedItem("budget") as HTMLInputElement).value).toBe("120000");
    expect((form.elements.namedItem("kpi") as HTMLInputElement).value).toBe("상담 10건");
    expect((form.elements.namedItem("startAt") as HTMLInputElement).value).toBe("2026-09-01");
    expect((form.elements.namedItem("endAt") as HTMLInputElement).value).toBe("2026-09-10");
    expect(predecessor.options.map(option => option.value)).toEqual(["other-a"]);
  });

  it("rejects a predecessor that belongs to another project", () => {
    expect(validateTaskPredecessors("new-task", "suchan", ["other-a"], tasks)).toEqual({
      ok: false,
      message: "선행 업무는 같은 프로젝트에서만 선택할 수 있습니다.",
    });
  });
});
