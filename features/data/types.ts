export type ProjectType="REVENUE"|"RESEARCH"|"PERSONAL"|"OPERATIONS";
export type Project={id:string;name:string;description:string;location?:string;parentProjectId?:string;type:ProjectType;status:"NORMAL"|"CAUTION"|"RISK"|"PAUSED";includeInFinance:boolean};
export type Task={id:string;projectId:string;title:string;status:"TODO"|"IN_PROGRESS"|"DONE";priority:number;dueAt:string|null};
export type Outcome={id:string;projectId:string;title:string;kind:string;date:string};
export type CashItem={id:string;projectId:string;title:string;direction:"IN"|"OUT";amount:number;date:string;status?:"PLANNED"};
export type Transaction=CashItem&{category:string};
export type CompanyData={projects:Project[];tasks:Task[];outcomes:Outcome[];expectedCash:CashItem[];transactions:Transaction[]};
