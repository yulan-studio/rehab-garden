"use client";

import { useState } from "react";

const tasks = [
  { id: 1, title: "脚踝活动", detail: "轻轻活动脚踝，帮助身体醒来", icon: "🦶", points: 2 },
  { id: 2, title: "坐姿深呼吸", detail: "慢慢吸气，再慢慢呼气", icon: "🌿", points: 2 },
  { id: 3, title: "短距离走动", detail: "按照治疗师允许的范围走一小段", icon: "🚶", points: 3 },
];

const encouragements = ["你今天为自己努力了一点点，已经很棒了。", "慢慢来，完成一小步也是进步。", "你的坚持，正在让花园一点点开放。"];

export default function Home() {
  const [completed, setCompleted] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const points = completed.reduce((total, id) => total + (tasks.find((task) => task.id === id)?.points ?? 0), 0);
  function toggleTask(id: number) {
    setCompleted((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setMessage(encouragements[(id - 1) % encouragements.length]);
  }
  return <main className="min-h-screen bg-[#fffaf3] text-[#3c4035]"><div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:py-12">
    <header className="mb-8 flex items-center justify-between"><div><p className="mb-2 text-sm font-semibold tracking-[0.18em] text-[#8a9a69]">康 复 花 园</p><h1 className="text-3xl font-bold tracking-tight text-[#34402d] sm:text-4xl">早上好，三姨 🌷</h1><p className="mt-2 text-base text-[#78806e]">今天也只需要向前走一小步。</p></div><div className="rounded-2xl bg-white px-4 py-3 text-center shadow-sm ring-1 ring-[#eee6d8]"><div className="text-2xl font-bold text-[#d88958]">{points}</div><div className="text-xs text-[#8d9583]">今日积分</div></div></header>
    <section className="mb-6 rounded-3xl bg-[#dfead2] p-6 shadow-sm sm:p-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold text-[#6e825a]">今天的康复花园</p><h2 className="mt-1 text-2xl font-bold text-[#34402d]">已经开出 {completed.length} 朵小花</h2><p className="mt-2 max-w-md text-sm leading-6 text-[#617054]">每一次练习都是在照顾自己。累了也可以休息，花园不会消失。</p></div><div className="flex h-28 items-end justify-center gap-2 rounded-2xl bg-[#eff6e8] px-6 pb-4 text-4xl shadow-inner" aria-label="康复花园">{Array.from({ length: 5 }).map((_, index) => <span key={index} className={index < completed.length ? "animate-pulse" : "opacity-25 grayscale"}>{["🌼", "🌷", "🌸", "🌻", "💐"][index]}</span>)}</div></div></section>
    {message && <div className="mb-6 rounded-2xl bg-[#fff0dc] px-5 py-4 text-center text-base font-medium text-[#9a6847]">{message}</div>}
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#eee6d8] sm:p-7"><div className="mb-5 flex items-end justify-between"><div><p className="text-sm font-semibold text-[#8a9a69]">今日计划</p><h2 className="mt-1 text-2xl font-bold text-[#34402d]">给自己一点温柔的练习</h2></div><span className="text-sm text-[#8d9583]">{completed.length}/{tasks.length} 已完成</span></div><div className="space-y-3">{tasks.map((task) => { const isDone = completed.includes(task.id); return <button key={task.id} onClick={() => toggleTask(task.id)} className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${isDone ? "border-[#b8d49e] bg-[#f1f8eb]" : "border-[#eee8dc] bg-[#fffdfa]"}`}><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f8eddc] text-2xl">{task.icon}</span><span className="min-w-0 flex-1"><span className={`block font-bold ${isDone ? "text-[#73915e] line-through" : "text-[#454b3e]"}`}>{task.title}</span><span className="mt-1 block text-sm text-[#8b9185]">{task.detail}</span></span><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-lg ${isDone ? "border-[#8eaf70] bg-[#8eaf70] text-white" : "border-[#d8decf] text-transparent"}`}>✓</span></button>; })}</div></section>
    <p className="mt-6 text-center text-xs leading-5 text-[#9a9f94]">请按照医生或物理治疗师给出的计划练习。感到明显不适时，请先停止并联系医护人员。</p>
  </div></main>;
}
