"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Task = { id: string; title: string; detail: string; icon: string | null; points: number; completed: boolean };
type AuthUser = { id: string; name: string; displayName?: string | null; role: string; permissions: string[] };
const encouragements = ["你今天为自己努力了一点点，已经很棒了。", "慢慢来，完成一小步也是进步。", "你的坚持，正在让花园一点点开放。"];

export default function Home() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pain, setPain] = useState(0);
  const [fatigue, setFatigue] = useState("轻微");
  const [mood, setMood] = useState("不错");
  const [moodSaved, setMoodSaved] = useState(false);
  const [messageAuthor, setMessageAuthor] = useState("家人");
  const [messageText, setMessageText] = useState("");
  const [messageSaved, setMessageSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("rehab-user");
    const timer = window.setTimeout(() => {
      if (!stored) router.replace("/login");
      else {
        try { setCurrentUser(JSON.parse(stored) as AuthUser); } catch { localStorage.removeItem("rehab-user"); router.replace("/login"); }
      }
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [router]);

  useEffect(() => {
    fetch("/api/tasks").then(async (response) => {
      if (!response.ok) throw new Error("任务加载失败");
      const data = await response.json() as { tasks: Task[] };
      setTasks(data.tasks);
    }).catch(() => setError("暂时无法连接康复记录，请确认本地数据库和开发服务器正在运行。"))
      .finally(() => setLoading(false));
  }, []);

  const completed = tasks.filter((task) => task.completed);
  const points = completed.reduce((total, task) => total + task.points, 0);
  const hasPermission = (permission: string) => currentUser?.permissions.includes(permission) ?? false;
  const canComplete = hasPermission("COMPLETE_TASKS");
  const canRecordFeelings = hasPermission("RECORD_FEELINGS");
  const canSendEncouragement = hasPermission("SEND_ENCOURAGEMENT");
  const roleLabel = currentUser?.role === "PATIENT" ? "妈妈 · 康复者" : currentUser?.role === "CLINICIAN" ? "治疗师 · 康复管理" : `${currentUser?.displayName ?? "家人"} · 家庭成员`;

  async function toggleTask(task: Task) {
    if (!canComplete) return;
    const completedState = !task.completed;
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: completedState } : item));
    setMessage(encouragements[tasks.findIndex((item) => item.id === task.id) % encouragements.length]);
    const response = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId: task.id, completed: completedState }) });
    if (!response.ok) {
      setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: task.completed } : item));
      setError("这次记录没有保存成功，请再试一次。");
    }
  }

  async function saveMood() {
    if (!canRecordFeelings) return;
    setMoodSaved(false);
    const response = await fetch("/api/mood", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pain, fatigue, mood }) });
    if (response.ok) setMoodSaved(true);
    else setError("今天的身体感受没有保存成功，请再试一次。");
  }

  async function saveMessage() {
    if (!canSendEncouragement) return;
    if (!messageText.trim()) return;
    try {
      const response = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ author: messageAuthor, content: messageText }) });
      const data = await response.json().catch(() => ({})) as { error?: string; detail?: string };
      if (!response.ok) throw new Error(data.detail ?? data.error ?? `服务器返回 HTTP ${response.status}`);
      setMessageText("");
      setMessageSaved(true);
    } catch (saveError) {
      setMessageSaved(false);
      setError(`留言没有保存成功：${saveError instanceof Error ? saveError.message : "无法连接服务器"}`);
    }
  }

  function logout() {
    localStorage.removeItem("rehab-user");
    router.push("/login");
  }

  if (!mounted || !currentUser) return <main className="flex min-h-screen items-center justify-center bg-[#fffaf3] text-[#78806e]"><p>正在确认登录身份…</p></main>;

  return <main className="min-h-screen bg-[#fffaf3] text-[#3c4035]"><div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:py-12">
    <header className="mb-8 flex items-start justify-between gap-4"><div><p className="mb-2 text-sm font-semibold tracking-[0.18em] text-[#8a9a69]">康 复 花 园</p><h1 className="text-3xl font-bold tracking-tight text-[#34402d] sm:text-4xl">早上好，{currentUser?.displayName ?? currentUser?.name ?? "家人"} 🌷</h1><p className="mt-2 text-base text-[#78806e]">{currentUser?.role === "PATIENT" ? "今天也只需要向前走一小步。" : "谢谢你陪伴妈妈的康复。"}</p><span className="mt-3 inline-block rounded-full bg-[#eef5e8] px-3 py-1 text-xs font-semibold text-[#6e825a]">当前身份：{roleLabel}</span></div><div className="flex items-center gap-3"><div className="rounded-2xl bg-white px-4 py-3 text-center shadow-sm ring-1 ring-[#eee6d8]"><div className="text-2xl font-bold text-[#d88958]">{points}</div><div className="text-xs text-[#8d9583]">今日完成积分</div></div><button onClick={logout} className="rounded-full border border-[#d9cfc0] bg-white px-4 py-2 text-sm font-semibold text-[#777064] hover:bg-[#f8f3eb]">退出登录</button></div></header>
    <section className="mb-6 rounded-3xl bg-[#dfead2] p-6 shadow-sm sm:p-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold text-[#6e825a]">今天的康复花园</p><h2 className="mt-1 text-2xl font-bold text-[#34402d]">已经开出 {completed.length} 朵小花</h2><p className="mt-2 max-w-md text-sm leading-6 text-[#617054]">每一次练习都是在照顾自己。累了也可以休息，花园不会消失。</p></div><div className="flex h-28 items-end justify-center gap-2 rounded-2xl bg-[#eff6e8] px-6 pb-4 text-4xl shadow-inner" aria-label="康复花园">{Array.from({ length: 5 }).map((_, index) => <span key={index} className={index < completed.length ? "animate-pulse" : "opacity-25 grayscale"}>{["🌼", "🌷", "🌸", "🌻", "💐"][index]}</span>)}</div></div></section>
    {message && <div className="mb-6 rounded-2xl bg-[#fff0dc] px-5 py-4 text-center text-base font-medium text-[#9a6847]">{message}</div>}
    {error && <div className="mb-6 rounded-2xl bg-[#fff0dc] px-5 py-4 text-center text-sm text-[#9a6847]">{error}</div>}
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#eee6d8] sm:p-7"><div className="mb-5 flex items-end justify-between"><div><p className="text-sm font-semibold text-[#8a9a69]">今日计划</p><h2 className="mt-1 text-2xl font-bold text-[#34402d]">给自己一点温柔的练习</h2></div><span className="text-sm text-[#8d9583]">{completed.length}/{tasks.length} 已完成</span></div>
      {loading ? <p className="rounded-2xl bg-[#fffdfa] p-6 text-center text-[#8b9185]">正在准备今天的康复任务…</p> : <div className="space-y-3">{tasks.map((task) => <button key={task.id} disabled={!canComplete} onClick={() => toggleTask(task)} className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${canComplete ? "hover:-translate-y-0.5 hover:shadow-md" : "cursor-default"} ${task.completed ? "border-[#b8d49e] bg-[#f1f8eb]" : "border-[#eee8dc] bg-[#fffdfa]"}`}><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f8eddc] text-2xl">{task.icon}</span><span className="min-w-0 flex-1"><span className={`block font-bold ${task.completed ? "text-[#73915e] line-through" : "text-[#454b3e]"}`}>{task.title}</span><span className="mt-1 block text-sm text-[#8b9185]">{task.detail}</span></span><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-lg ${task.completed ? "border-[#8eaf70] bg-[#8eaf70] text-white" : "border-[#d8decf] text-transparent"}`}>✓</span></button>)}</div>}
    </section>
    {canRecordFeelings ? <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#eee6d8] sm:p-7"><div className="mb-5"><p className="text-sm font-semibold text-[#8a9a69]">照顾自己的感受</p><h2 className="mt-1 text-2xl font-bold text-[#34402d]">今天身体感觉怎么样？</h2></div><div className="grid gap-5 sm:grid-cols-3"><label className="text-sm font-semibold text-[#69715f]">疼痛程度：{pain}<input className="mt-3 w-full accent-[#8eaf70]" type="range" min="0" max="10" value={pain} onChange={(event) => setPain(Number(event.target.value))} /></label><label className="text-sm font-semibold text-[#69715f]">疲劳程度<select className="mt-3 w-full rounded-xl border border-[#e8e1d6] bg-[#fffdfa] p-3 font-normal" value={fatigue} onChange={(event) => setFatigue(event.target.value)}><option>轻微</option><option>中等</option><option>很累</option></select></label><label className="text-sm font-semibold text-[#69715f]">今天的心情<select className="mt-3 w-full rounded-xl border border-[#e8e1d6] bg-[#fffdfa] p-3 font-normal" value={mood} onChange={(event) => setMood(event.target.value)}><option>不错</option><option>一般</option><option>需要陪伴</option></select></label></div><button onClick={saveMood} className="mt-6 rounded-full bg-[#8eaf70] px-6 py-3 font-semibold text-white transition hover:bg-[#78975e]">{moodSaved ? "已记录今天的感受 ✓" : "保存今天的感受"}</button></section> : null}
    {canSendEncouragement ? <section className="mt-6 rounded-3xl bg-[#fff4e6] p-5 shadow-sm ring-1 ring-[#f0dfc9] sm:p-7"><div className="mb-5"><p className="text-sm font-semibold text-[#bd8055]">来自家人的牵挂</p><h2 className="mt-1 text-2xl font-bold text-[#594538]">给妈妈留一句话</h2></div><div className="grid gap-3 sm:grid-cols-[150px_1fr_auto]"><input aria-label="留言人" className="rounded-xl border border-[#ead9c5] bg-white p-3" value={messageAuthor} onChange={(event) => setMessageAuthor(event.target.value)} placeholder="你的名字" /><input aria-label="鼓励留言" className="rounded-xl border border-[#ead9c5] bg-white p-3" value={messageText} onChange={(event) => setMessageText(event.target.value)} maxLength={240} placeholder="例如：妈妈，慢慢来，我们陪着你。" /><button onClick={saveMessage} className="rounded-full bg-[#d88958] px-5 py-3 font-semibold text-white transition hover:bg-[#bd7044]">{messageSaved ? "已送达 ✓" : "送出鼓励"}</button></div></section> : null}
    <p className="mt-6 text-center text-xs leading-5 text-[#9a9f94]">请按照医生或物理治疗师给出的计划练习。感到明显不适时，请先停止并联系医护人员。</p>
  </div></main>;
}
