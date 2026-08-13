'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { NotificationCenter } from '@/components/notifications/notification-center';

interface TopnavProps { userName: string | null; plan: string; creditsRemaining: number; }

export function Topnav({ userName, plan, creditsRemaining }: TopnavProps) {
  const router = useRouter();
  const supabase = createClient();
  async function handleLogout() { await supabase.auth.signOut(); router.push('/'); router.refresh(); }
  return <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#090a0e]/80 px-4 backdrop-blur-xl md:px-6">
    <button onClick={() => router.push('/dashboard/projects')} className="hidden w-full max-w-md items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5 text-left text-xs text-white/30 sm:flex"><span className="text-sm">⌕</span><span>Search projects, templates and screens…</span><kbd className="ml-auto rounded-md border border-white/[0.08] px-1.5 py-0.5 text-[9px] text-white/20">⌘ K</kbd></button>
    <div className="ml-auto flex items-center gap-2.5"><div className="hidden rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-1.5 text-[10px] text-white/45 sm:block"><span className="text-studio-citron">●</span> {creditsRemaining.toLocaleString()} credits · <span className="capitalize">{plan}</span></div><NotificationCenter /><div className="group relative"><button className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 text-xs font-semibold ring-2 ring-white/10" aria-label="Account menu">{(userName ?? 'U').charAt(0).toUpperCase()}</button><div className="invisible absolute right-0 top-11 w-48 rounded-2xl border border-white/10 bg-[#14151b] p-2 opacity-0 shadow-2xl transition group-hover:visible group-hover:opacity-100"><p className="truncate px-2 py-2 text-xs text-white/40">{userName}</p><button onClick={handleLogout} className="w-full rounded-xl px-2 py-2 text-left text-xs text-white/60 hover:bg-white/5 hover:text-white">Log out</button></div></div></div>
  </header>;
}
