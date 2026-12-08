"use client";
import { useEffect, useState } from "react";
type Props = { isPatient: boolean; canView: boolean };
type MoodLog = { id: string; date: string; pain: number | null; fatigue: string | null; mood: string | null };
const people = [{ id: "family-daughter", label: "女儿" }, { id: "family-husband", label: "爸爸" }, { id: "clinician-main", label: "治疗师" }];
export default function MoodSharing({ isPatient, canView }: Props) {
  const canSee = canView || isPatient; const [shares, setShares] = useState<Record<string, boolean>>({ "family-daughter": true, "family-husband": true, "clinician-main": true }); const [logs, setLogs] = useState<MoodLog[]>([]); const [saved, setSaved] = useState(false);
  useEffect(() => { if (!canSee) return; fetch("/api/mood").then(async (response) => { if (!response.ok) return; const data = await response.json() as { logs?: MoodLog[] }; setLogs(data.logs ?? []); }); }, [canSee]);
  async function save() { const response = await fetch("/api/mood", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shares }) }); if (response.ok) setSaved(true); }
  if (!canSee) return null;
  const latest = logs[0];
  if (!isPatient && !latest) return null;
  return <section className="garden-card garden-feelings"><div className="garden-card-heading"><div><span className="garden-kicker kicker-blue">身体状态分享</span><h2>{isPatient ? "今天的身体状态分享" : "妈妈今天的身体状态"}</h2></div></div>{isPatient ? <><p className="mt-4 text-sm font-semibold text-[#53634b]">身体状态分享给：</p><div className="mood-share-list">{people.map((person) => <label key={person.id}><input type="checkbox" checked={shares[person.id] === true} onChange={(event) => setShares((items) => ({ ...items, [person.id]: event.target.checked }))} />{person.label}</label>)}</div><button onClick={() => void save()} className="garden-green-button">{saved ? "已保存分享设置 ✓" : "保存分享设置"}</button></> : latest ? <div className="mood-latest"><strong>{new Date(latest.date).toLocaleDateString("zh-CN", { timeZone: "Asia/Shanghai" })}</strong><span>疼痛：{latest.pain ?? "未记录"}</span><span>疲劳：{latest.fatigue ?? "未记录"}</span><span>心情：{latest.mood ?? "未记录"}</span></div> : null}</section>;
}
