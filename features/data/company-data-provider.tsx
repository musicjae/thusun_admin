"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import initial from "@/data/initial-data.json";
import type { CashItem, CompanyData, Outcome, Project, Task, Transaction } from "./types";

const STORAGE_KEY="thesun-command-center-v1";
type DataContext={data:CompanyData;addProject:(value:Omit<Project,"id"|"status">)=>void;addTask:(value:Omit<Task,"id"|"status">)=>void;addOutcome:(value:Omit<Outcome,"id">)=>void;addExpectedCash:(value:Omit<CashItem,"id"|"status">)=>void;addTransaction:(value:Omit<Transaction,"id">)=>void;replaceData:(data:CompanyData)=>void;reset:()=>void};
const Context=createContext<DataContext|null>(null);
const seed=initial as CompanyData;
const id=()=>globalThis.crypto?.randomUUID?.()??`${Date.now()}-${Math.random()}`;
function mergeSeed(saved:CompanyData){const merged=structuredClone(saved);for(const collection of ["projects","tasks","outcomes","expectedCash","transactions"] as const){for(const item of seed[collection]){const index=merged[collection].findIndex(existing=>existing.id===item.id);if(index<0)(merged[collection] as typeof item[]).push(item);else merged[collection][index]={...merged[collection][index],...item} as never}}return merged}
export function CompanyDataProvider({children}:{children:React.ReactNode}){const[data,setData]=useState<CompanyData>(seed);const[ready,setReady]=useState(false);useEffect(()=>{try{const saved=localStorage.getItem(STORAGE_KEY);if(saved)setData(mergeSeed(JSON.parse(saved)))}finally{setReady(true)}},[]);useEffect(()=>{if(ready)localStorage.setItem(STORAGE_KEY,JSON.stringify(data))},[data,ready]);const value=useMemo<DataContext>(()=>({data,addProject:value=>setData(current=>({...current,projects:[...current.projects,{...value,id:id(),status:"NORMAL"}]})),addTask:value=>setData(current=>({...current,tasks:[...current.tasks,{...value,id:id(),status:"TODO"}]})),addOutcome:value=>setData(current=>({...current,outcomes:[...current.outcomes,{...value,id:id()}]})),addExpectedCash:value=>setData(current=>({...current,expectedCash:[...current.expectedCash,{...value,id:id(),status:"PLANNED"}]})),addTransaction:value=>setData(current=>({...current,transactions:[...current.transactions,{...value,id:id()}]})),replaceData:setData,reset:()=>setData(seed)}),[data]);return <Context.Provider value={value}>{children}</Context.Provider>}
export function useCompanyData(){const context=useContext(Context);if(!context)throw new Error("CompanyDataProvider is missing");return context}
