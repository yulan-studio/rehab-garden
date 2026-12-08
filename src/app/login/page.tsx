"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitLogin(payload: { inviteCode?: string; inviteToken?: string }) {
    setLoading(true);
    setError("");
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: controller.signal });
      window.clearTimeout(timeout);
      const data = await response.json() as { error?: string };
      if (response.ok) router.push("/");
      else setError(data.error ?? "登录失败，请再试一次。");
    } catch (loginError) {
      setError(loginError instanceof DOMException && loginError.name === "AbortError" ? "登录超时，请确认 MySQL 正在运行。" : "无法连接登录服务，请确认开发服务器正在运行。");
    }
    setLoading(false);
  }

  useEffect(() => {
    const inviteToken = new URLSearchParams(window.location.search).get("invite");
    const timer = window.setTimeout(() => { if (inviteToken) void submitLogin({ inviteToken }); }, 0);
    return () => window.clearTimeout(timer);
    // The invite token is read once when the login page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitLogin({ inviteCode });
  }

  return <main className="flex min-h-screen items-center justify-center bg-[#fffaf3] px-5"><section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm ring-1 ring-[#eee6d8]"><p className="text-sm font-semibold tracking-[0.18em] text-[#8a9a69]">康 复 花 园</p><h1 className="mt-3 text-3xl font-bold text-[#34402d]">欢迎回来 🌷</h1><p className="mt-3 leading-6 text-[#78806e]">请输入家人给你的邀请码，进入对应的康复空间。</p><form onSubmit={login} className="mt-7"><div className="login-code-row"><label htmlFor="invite-code" className="text-sm font-semibold text-[#69715f]">邀请码</label><input id="invite-code" autoFocus className="w-full rounded-xl border border-[#e8e1d6] p-4 uppercase outline-none focus:border-[#8eaf70]" value={inviteCode} onChange={(event) => setInviteCode(event.target.value)} placeholder="例如 MOM-001" /></div><button disabled={loading} className="mt-5 w-full rounded-full bg-[#8eaf70] px-6 py-3 font-semibold text-white disabled:opacity-60">{loading ? "正在进入…" : "进入康复花园"}</button></form>{error && <p className="mt-4 rounded-xl bg-[#fff0dc] p-3 text-sm text-[#a66c45]">{error}</p>}<p className="mt-6 text-xs leading-5 text-[#9a9f94]">当前为家庭原型的邀请码登录，正式使用前需要升级为安全登录方式。</p></section></main>;
}
