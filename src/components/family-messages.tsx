"use client";
import { useEffect, useState } from "react";
type Message = { id: string; author: string; content: string; createdAt: string };
type Props = { canSend: boolean; isPatient: boolean };
export default function FamilyMessages({ canSend, isPatient }: Props) {
  const canView = canSend || isPatient;
  const [messages, setMessages] = useState<Message[]>([]); const [content, setContent] = useState(""); const [saved, setSaved] = useState(false); const [error, setError] = useState("");
  useEffect(() => { if (!canView) return; fetch("/api/messages").then(async (response) => { if (!response.ok) throw new Error("留言加载失败"); const data = await response.json() as { messages: Message[] }; setMessages(data.messages); }).catch((err) => setError(err instanceof Error ? err.message : "留言加载失败")); }, [canView]);
  async function send() { if (!content.trim()) return; setError(""); const response = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content }) }); const data = await response.json() as { message?: Message; error?: string; detail?: string }; if (!response.ok || !data.message) { setError(data.detail ?? data.error ?? "留言保存失败"); return; } setMessages((items) => [data.message!, ...items]); setContent(""); setSaved(true); }
  if (!canView) return null;
  return <section className="garden-card garden-family"><div className="garden-card-heading"><div><span className="garden-kicker kicker-orange">家人鼓励</span><h2>{isPatient ? "家人的话和给自己的话" : "给妈妈留一句话"}</h2><p>{isPatient ? "女儿、爸爸的鼓励，以及写给自己的温柔话语。" : "写一句温柔的话，为妈妈今天加一点力量。"}</p></div></div><div className="family-message-list">{messages.length === 0 ? <p className="text-sm text-[#8a9582]">还没有留言。</p> : messages.map((item) => <article key={item.id} className="family-message"><div><strong>{item.author}</strong><time>{new Date(item.createdAt).toLocaleDateString("zh-CN")}</time></div><p>{item.content}</p></article>)}</div>{(canSend || isPatient) && <><textarea aria-label="鼓励留言" value={content} onChange={(event) => setContent(event.target.value)} maxLength={240} placeholder={isPatient ? "写一句给自己的话……" : "写下想对妈妈说的话……"} /><button onClick={() => void send()} className="garden-orange-button">{saved ? "已保存 ✓" : isPatient ? "保存给自己的话" : "送出鼓励"}</button></>}{error && <p className="mt-3 text-sm text-[#a25538]">{error}</p>}</section>;
}
