"use client";
import { Sidebar } from "@/components/app-shell/sidebar";
import { QuickAdd } from "@/components/operations/quick-add";
import { useCompanyData } from "@/features/data/company-data-provider";
import { projectPath } from "@/features/projects/hierarchy";

export default function Outcomes(){const{data}=useCompanyData();const desilo=data.projects.find(project=>project.id==="project-desilo-fds");return <div className="app-frame"><Sidebar/><main className="main-content"><header className="topbar"><div><p className="eyebrow">OUTCOMES</p><h1>성과</h1></div><QuickAdd/></header><section className="panel outcome-board"><div className="section-head"><div><h2>성과 기록</h2><p>실제로 만들어낸 결과를 기록합니다.</p></div><span>{data.outcomes.length}건</span></div>{data.outcomes.length?data.outcomes.map(item=><article className="outcome-row" key={item.id}><span className="outcome-mark">✓</span><div><strong>{item.title}</strong><p>{projectPath(data.projects,item.projectId)} · {item.date}</p></div></article>):<div className="empty-state"><h3>아직 등록된 성과가 없습니다</h3><p>빠른 추가에서 성과를 기록하세요.</p></div>}{desilo&&<article className="outcome-project-watch"><span className="outcome-mark">0</span><div><strong>{projectPath(data.projects,desilo.id)}</strong><p>등록된 성과 없음 · 외주 성과를 확인하면 기록하세요.</p></div></article>}</section></main></div>}
