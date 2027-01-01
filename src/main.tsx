import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { DB, Table, STATUS, KATEGORI, load, save, subscribe, sb } from './data'
import Detail from './Detail'
import './index.css'

const warna: Record<string, string> = { 'Belum Mulai': 'text-slate-400', Dikerjakan: 'text-amber-300', Terhambat: 'text-red-300', Review: 'text-sky-300', Selesai: 'text-green-300' }

function Login() {
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [err, setErr] = useState('')
  return <form className="max-w-sm mx-auto p-6 grid gap-3" onSubmit={async e => { e.preventDefault(); const r = await sb!.auth.signInWithPassword({ email, password }); setErr(r.error?.message ?? '') }}>
    <h1 className="text-xl font-semibold">Masuk</h1>
    <input type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
    <input type="password" required placeholder="Kata sandi" value={password} onChange={e => setPassword(e.target.value)} />
    <button>Masuk</button><p className="text-red-300 text-sm">{err}</p></form>
}

function Tasks({ uid }: { uid: string|null }) {
  const [db, setDb] = useState<DB>(), [err, setErr] = useState('')
  const [who, setWho] = useState('yasin'), [open, setOpen] = useState<string|null>(null), [kanban, setKanban] = useState(false)
  const [f, setF] = useState({ pic: '', category: '', status: '', q: '' })
  const [title, setTitle] = useState(''), [pic, setPic] = useState(''), [cat, setCat] = useState(KATEGORI[0])
  const refresh = useCallback(() => { load().then(setDb).catch(e => setErr(e.message)) }, [])
  useEffect(() => { refresh(); return subscribe(refresh) }, [refresh])
  const write = async (t: Table, id: string|null, v: object) => {
    try { await save(t, id, v); setErr(''); refresh(); return true }
    catch (e) { const m = (e as Error).message; setErr(m); alert(m); return false }
  }
  if (!db) return <p className="p-6">{err || 'Memuat…'}</p>
  const me = db.members.find(m => sb ? m.user_id === uid : m.id === who)
  if (!me) return <p className="p-6">Akun ini belum dihubungkan ke anggota. <button onClick={() => sb?.auth.signOut()}>Keluar</button></p>
  const rows = db.tasks.filter(t => !t.deleted_at && (!f.pic || t.pic === f.pic) && (!f.category || t.category === f.category) && (!f.status || t.status === f.status) && t.title.toLowerCase().includes(f.q.toLowerCase()))
  const names = db.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)
  const filter = (k: 'category'|'status', label: string, list: string[]) =>
    <select value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}><option value="">{label}</option>{list.map(x => <option key={x}>{x}</option>)}</select>
  const card = (t: DB['tasks'][number]) => <article key={t.id} className="bg-[#161A1E] border border-[#252B33] rounded-xl p-3 grid gap-2">
    <button className="text-left !border-0 !p-0" onClick={() => setOpen(t.id)}>{t.title}</button>
    <p className="text-sm text-[#8B949E]">{db.members.find(m => m.id === t.pic)?.name} · {t.category} · {t.priority}{t.deadline && ` · ${t.deadline}`}</p>
    {t.pic === me.id
      ? <select className={warna[t.status]} value={t.status} onChange={e => e.target.value === 'Terhambat' ? setOpen(t.id) : write('tasks', t.id, { status: e.target.value })}>{STATUS.map(s => <option key={s}>{s}</option>)}</select>
      : <span className={`text-sm ${warna[t.status]}`}>{t.status} · baca saja</span>}
    {t.status === 'Terhambat' && <p className="text-sm text-red-300">{t.blocked_reason}</p>}
  </article>
  const current = db.tasks.find(t => t.id === open && !t.deleted_at)
  return <main className={`mx-auto p-4 grid gap-3 ${kanban ? 'max-w-7xl' : 'max-w-2xl'}`}>
    {!sb && <p className="text-sm text-amber-300 flex gap-2 items-center">Mode Lokal (Preview)<select value={who} onChange={e => { setWho(e.target.value); setOpen(null) }}>{names}</select></p>}
    <header className="flex gap-2 items-center"><h1 className="flex-1 text-xl font-semibold">Tugas</h1><button onClick={() => setKanban(!kanban)}>{kanban ? 'Daftar' : 'Kanban'}</button>{sb && <button onClick={() => sb?.auth.signOut()}>Keluar</button>}</header>
    {err && <p className="text-red-300">{err} <button onClick={() => { setErr(''); refresh() }}>Coba lagi</button></p>}
    <div className="grid grid-cols-2 gap-2">
      <input placeholder="Cari judul" value={f.q} onChange={e => setF({ ...f, q: e.target.value })} />
      <select value={f.pic} onChange={e => setF({ ...f, pic: e.target.value })}><option value="">Semua PIC</option>{names}</select>
      {filter('category', 'Semua kategori', KATEGORI)}{filter('status', 'Semua status', STATUS)}
    </div>
    <form className="grid gap-2" onSubmit={async e => { e.preventDefault(); if (title.trim() && await write('tasks', null, { title: title.trim(), pic: me.role === 'ketua' && pic ? pic : me.id, category: cat, status: 'Belum Mulai', priority: 'Sedang', description: '' })) setTitle('') }}>
      <input placeholder="Tugas baru" value={title} onChange={e => setTitle(e.target.value)} />
      <div className="flex gap-2 flex-wrap"><select value={cat} onChange={e => setCat(e.target.value)}>{KATEGORI.map(k => <option key={k}>{k}</option>)}</select>
        {me.role === 'ketua' && <select value={pic || me.id} onChange={e => setPic(e.target.value)}>{names}</select>}<button>Tambah</button></div>
    </form>
    {!rows.length && <p className="text-[#8B949E]">Tidak ada tugas.</p>}
    {kanban
      ? <div className="flex gap-3 overflow-x-auto">{STATUS.map(s => <section key={s} className="min-w-60 flex-1 grid gap-2 content-start"><h2 className={warna[s]}>{s}</h2>{rows.filter(t => t.status === s).map(card)}</section>)}</div>
      : rows.map(card)}
    {current && <Detail key={current.id + me.id} db={db} me={me} task={current} write={write} close={() => setOpen(null)} />}
  </main>
}

function App() {
  const [uid, setUid] = useState<string|null|undefined>(sb ? undefined : null)
  useEffect(() => {
    const s = sb?.auth.onAuthStateChange((_e, session) => setUid(session?.user.id ?? null))
    return () => s?.data.subscription.unsubscribe()
  }, [])
  if (uid === undefined) return <p className="p-6">Memuat…</p>
  return sb && !uid ? <Login /> : <Tasks key={uid ?? 'lokal'} uid={uid} />
}
createRoot(document.getElementById('root')!).render(<App />)
