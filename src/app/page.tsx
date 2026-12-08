"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FamilyMessages from "@/components/family-messages";
import TherapistMessages from "@/components/therapist-messages";
import MoodSharing from "@/components/mood-sharing";
import ProgressFlowers from "@/components/progress-flowers";

type Task = { id: string; title: string; detail: string; icon: string | null; points: number; completed: boolean };
type AuthUser = { id: string; name: string; displayName?: string | null; role: string; permissions: string[] };
type SpeechRecognitionLike = { lang: string; interimResults: boolean; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; start: () => void };
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };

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
  const [messageText, setMessageText] = useState("");
  const [messageSaved, setMessageSaved] = useState(false);
  const [timeGreeting, setTimeGreeting] = useState("早上好");

  useEffect(() => {
    const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Shanghai" }).format(new Date()));
    const timer = window.setTimeout(() => setTimeGreeting(hour >= 5 && hour < 12 ? "早上好" : hour >= 12 && hour < 18 ? "下午好" : "晚上好"), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetch("/api/auth/me").then(async (response) => {
        if (!response.ok) throw new Error("未登录");
        const data = await response.json() as { user: AuthUser };
        setCurrentUser(data.user);
      }).catch(() => router.replace("/login")).finally(() => setMounted(true));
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
  const hasPermission = (permission: string) => currentUser?.permissions.includes(permission) ?? false;
  const canComplete = hasPermission("COMPLETE_TASKS");
  const canRecordFeelings = hasPermission("RECORD_FEELINGS");
  const canSendEncouragement = hasPermission("SEND_ENCOURAGEMENT");
  const canManageInvites = currentUser?.id === "family-daughter" || currentUser?.role === "SUPER_ADMIN";
  const canCreateExercise = hasPermission("CREATE_OFFICIAL_EXERCISE");

  async function toggleTask(task: Task) {
    if (!canComplete) return;
    const completedState = !task.completed;
    setTasks((items) => items.map((item) => item.id === task.id ? { ...item, completed: completedState } : item));
    setMessage(encouragements[tasks.findIndex((item) => item.id === task.id) % encouragements.length]);
    const response = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId: task.id, completed: completedState }) });
    if (!response.ok) { setTasks((items) => items.map((item) => item.id === task.id ? { ...item, completed: task.completed } : item)); setError("这次记录没有保存成功，请再试一次。"); }
  }

  async function saveMood() {
    if (!canRecordFeelings) return;
    setMoodSaved(false);
    const response = await fetch("/api/mood", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pain, fatigue, mood }) });
    if (response.ok) setMoodSaved(true); else setError("今天的身体感受没有保存成功，请再试一次。");
  }

  async function saveMessage() {
    if (!canSendEncouragement || !messageText.trim()) return;
    try {
      const response = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ author: currentUser?.displayName ?? currentUser?.name ?? "家人", content: messageText }) });
      const data = await response.json().catch(() => ({})) as { error?: string; detail?: string };
      if (!response.ok) throw new Error(data.detail ?? data.error ?? `服务器返回 HTTP ${response.status}`);
      setMessageText(""); setMessageSaved(true);
    } catch (saveError) { setMessageSaved(false); setError(`留言没有保存成功：${saveError instanceof Error ? saveError.message : "无法连接服务器"}`); }
  }

  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); }

  function startVoiceInput() { const Speech = (window as SpeechWindow).SpeechRecognition ?? (window as SpeechWindow).webkitSpeechRecognition; if (!Speech) { setError("当前 iPhone 浏览器不支持网页麦克风输入，请点击输入框后使用系统键盘上的麦克风"); return; } try { const recognition = new Speech(); recognition.lang = "zh-CN"; recognition.interimResults = false; recognition.onresult = (event) => setMessageText(Array.from(event.results).map((result) => result[0]?.transcript ?? "").join("")); recognition.onerror = () => setError("语音输入没有成功，请点击输入框后使用系统键盘上的麦克风"); recognition.start(); } catch { setError("语音输入无法启动，请点击输入框后使用系统键盘上的麦克风"); } }

  if (!mounted || !currentUser) return <main className="garden-page home-page flex min-h-screen items-center justify-center"><p className="text-[#6f7d63]">正在确认登录身份…</p></main>;

  const planHint = currentUser.role === "PATIENT" ? "给自己一点温柔的练习。" : currentUser.role === "CLINICIAN" ? "用专业的陪伴，帮助妈妈一步一步恢复力量。" : "陪妈妈完成今天的小练习，把每一步都变成温柔的鼓励。";

  return <main className="garden-page home-page min-h-screen text-[#34402d]"><div className="garden-container mx-auto max-w-5xl px-4 py-5 sm:px-8 sm:py-8">
    <header className="garden-header mb-5 sm:mb-7"><div className="garden-topbar"><div className="garden-topbar-left"><span className="garden-brand">康复花园</span></div><div className="garden-topbar-right">{canManageInvites && <a className="garden-logout" href="/manage/invites">家庭邀请</a>}{canCreateExercise && <a className="garden-logout" href="/manage/exercises">添加训练</a>}{currentUser.id === "family-daughter" && <a className="garden-logout" href="/history">康复历史</a>}<button onClick={logout} className="garden-logout">退出登录</button></div></div><div className="garden-greeting-row mt-5"><h1 className="garden-greeting">{timeGreeting}，{currentUser.displayName ?? currentUser.name}</h1><p className="mt-2 text-sm text-[#697662] sm:text-base">{currentUser.role === "PATIENT" ? "今天也只需要向前走一小步。" : "谢谢你陪伴妈妈的康复。"}</p></div></header>

    <section className="garden-card garden-progress mb-5"><div className="garden-section-heading"><div><span className="garden-kicker">今日进度</span><h2>已完成 {completed.length}/{tasks.length} 项</h2><p>每完成一项，花园就多开一朵小花。</p></div><div className="garden-flowers" aria-label="康复花园"><ProgressFlowers completed={completed.length} /></div></div></section>

    {message && <div className="garden-notice mb-5">{message}</div>}
    {error && <div className="garden-error mb-5">{error}</div>}

    <section className="garden-card garden-plan"><div className="garden-card-heading"><div><span className="garden-kicker kicker-peach">今日计划</span><h2>完成今天的康复练习</h2><p>{planHint}</p></div><span className="garden-count">{completed.length}/{tasks.length} 已完成</span></div>{loading ? <p className="garden-loading">正在准备今天的康复任务…</p> : <div className="garden-task-list">{tasks.map((task) => <button key={task.id} disabled={!canComplete} onClick={() => toggleTask(task)} className={`garden-task ${task.completed ? "task-done" : ""} ${!canComplete ? "task-readonly" : ""}`}><span className="task-icon">{task.icon}</span><span className="task-copy"><strong>{task.title}</strong><small>{task.detail}</small></span><span className="task-check">{task.completed ? "✓" : ""}</span></button>)}</div>}</section>

    {canRecordFeelings && <section className="garden-card garden-feelings"><div className="garden-card-heading"><div><span className="garden-kicker kicker-blue">身体感受</span><h2>记录今天的身体状态</h2><p>记录下来，方便自己和家人了解变化。</p></div></div><div className="feelings-grid"><label>疼痛程度：{pain}<input className="pain-slider" type="range" min="0" max="10" value={pain} onChange={(event) => setPain(Number(event.target.value))} /></label><label>疲劳程度<select value={fatigue} onChange={(event) => setFatigue(event.target.value)}><option>轻微</option><option>中等</option><option>很累</option></select></label><label>今天的心情<select value={mood} onChange={(event) => setMood(event.target.value)}><option>不错</option><option>一般</option><option>需要陪伴</option></select></label></div><button onClick={saveMood} className="garden-green-button">{moodSaved ? "已记录今天的感受 ✓" : "保存今天的感受"}</button></section>}

    {canSendEncouragement && <section className="garden-card garden-family"><div className="garden-card-heading"><div><span className="garden-kicker kicker-orange">家人鼓励</span><h2>给妈妈留一句话</h2><p>写一句温柔的话，为今天加一点力量。</p></div></div><textarea aria-label="鼓励留言" value={messageText} onChange={(event) => setMessageText(event.target.value)} maxLength={240} placeholder="写下想对妈妈说的话……" /><button type="button" onClick={startVoiceInput} className="voice-input-button" aria-label="使用麦克风输入">🎙️ 使用麦克风输入</button><button onClick={saveMessage} className="garden-orange-button">{messageSaved ? "已送达 ✓" : "送出鼓励"}</button></section>}

    <MoodSharing isPatient={currentUser.role === "PATIENT"} canView={hasPermission("VIEW_FEELINGS")} />
    {(currentUser.id === "family-daughter" || currentUser.id === "clinician-main") && <TherapistMessages userId={currentUser.id} />}
    <FamilyMessages canSend={canSendEncouragement} isPatient={currentUser.role === "PATIENT"} canView={currentUser.role !== "CLINICIAN" && (canSendEncouragement || currentUser.role === "PATIENT")} />
    <p className="garden-disclaimer">请按照医生或物理治疗师给出的计划练习。感到明显不适时，请先停止并联系医护人员。</p>
  </div></main>;
}
