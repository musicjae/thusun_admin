"use client";
import { Sidebar } from "@/components/app-shell/sidebar";
import { QuickAdd } from "@/components/operations/quick-add";
import { useCompanyData } from "@/features/data/company-data-provider";

const labels={REVENUE:"수익 프로젝트",RESEARCH:"연구",PERSONAL:"개인·철학",OPERATIONS:"회사 운영"} as const;
export default function Projects(){
  const{data}=useCompanyData();
  const roots=data.projects.filter(project=>!project.parentProjectId);
  const card=(project:typeof data.projects[number],nested=false)=><article className={`project-card${nested?" nested-project":""}`} key={project.id}><div><span className="status-dot"/><strong>{project.name}</strong></div>{nested&&<small className="project-parent">TheSun 운영의 하위 프로젝트</small>}<p>{project.description}</p><dl><div><dt>업무</dt><dd>{data.tasks.filter(item=>item.projectId===project.id).length}</dd></div><div><dt>성과</dt><dd>{data.outcomes.filter(item=>item.projectId===project.id).length}</dd></div><div><dt>예정 재무</dt><dd>{data.expectedCash.filter(item=>item.projectId===project.id).length}</dd></div></dl>{data.projects.filter(child=>child.parentProjectId===project.id).map(child=><div className="child-project" key={child.id}>{card(child,true)}</div>)}</article>;
  return <div className="app-frame"><Sidebar/><main className="main-content"><header className="topbar"><div><p className="eyebrow">PORTFOLIO</p><h1>프로젝트</h1></div><QuickAdd/></header><div className="portfolio-groups">{Object.entries(labels).map(([type,label])=><section className="portfolio-section" key={type}><div className="section-head"><h2>{label}</h2><span>{roots.filter(project=>project.type===type).length}개</span></div><div className="project-cards">{roots.filter(project=>project.type===type).map(project=>card(project))}</div></section>)}</div></main></div>
}
