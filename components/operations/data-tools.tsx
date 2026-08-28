"use client";
import { Download, RotateCcw, Upload } from "lucide-react";
import { useRef } from "react";
import { useCompanyData } from "@/features/data/company-data-provider";
import type { CompanyData } from "@/features/data/types";
export function DataTools(){const{data,replaceData,reset}=useCompanyData();const input=useRef<HTMLInputElement>(null);function download(){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const link=document.createElement("a");link.href=url;link.download=`thesun-backup-${new Date().toISOString().slice(0,10)}.json`;link.click();URL.revokeObjectURL(url)}async function upload(file?:File){if(!file)return;replaceData(JSON.parse(await file.text()) as CompanyData)}return <div className="data-tools"><button onClick={download}><Download size={16}/>JSON 내보내기</button><button onClick={()=>input.current?.click()}><Upload size={16}/>가져오기</button><button onClick={reset}><RotateCcw size={16}/>초기화</button><input ref={input} hidden type="file" accept="application/json" onChange={event=>upload(event.target.files?.[0])}/></div>}
