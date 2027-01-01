import { useState } from 'react'
import { DB, Member, Task, Table, STATUS, KATEGORI, PRIORITAS } from './data'

type Props = { db: DB; me: Member; task: Task; write: (t: Table, id: string|null, v: object) => Promise<boolean>; close: () => void }
export default function Detail({ db, me, task, write, close }: Props) {
  const [base, setBase] = useState(task), [d, setD] = useState(task)
  const [sub, setSub] = useState(''), [note, setNote] = useState('')
  const own = task.pic === me.id, boss = me.role === 'ketua'
  const clash = d.description !== base.description && task.description !== base.description && task.description !== d.description
  const set = (k: keyof Task, v: string|null) => setD({ ...d, [k]: v })
  const submit = async () => {
    if (d.status === 'Terhambat' && !d.blocked_reason?.trim()) return alert('Isi alasan terhambat.')
    if (d.result_url && !d.result_url.startsWith('https://')) return alert('URL harus diawali https://')
    const diff = Object.fromEntries(Object.entries(d).filter(([k, v]) => v !== base[k as keyof Task]))
    if (await write('tasks', task.id, diff)) close()
  }
  const pick = (k: 'status'|'category'|'priority', list: string[], on: boolean) =>
    <select disabled={!on} value={d[k]} onChange={e => set(k, e.target.value)}>{list.map(x => <option key={x}>{x}</option>)}</select>
  return (
    <div className="fixed inset-0 bg-black/60 flex items-end justify-center" onClick={close}>
      <div className="w-full max-w-xl max-h-[90vh] overflow-auto bg-[#0E1012] border border-[#252B33] rounded-t-2xl p-4 grid gap-3" onClick={e => e.stopPropagation()}>
        <button onClick={close}>Tutup</button>
        <input disabled={!boss} value={d.title} onChange={e => set('title', e.target.value)} />
        <select disabled={!boss} value={d.pic} onChange={e => set('pic', e.target.value)}>{db.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
        {pick('category', KATEGORI, boss)}{pick('priority', PRIORITAS, boss)}{pick('status', STATUS, own)}
        <input type="date" disabled={!boss} value={d.deadline ?? ''} onChange={e => set('deadline', e.target.value || null)} />
        <textarea disabled={!own} placeholder="Deskripsi" rows={4} value={d.description} onChange={e => set('description', e.target.value)} />
        {clash && <div className="border border-amber-700 p-3 rounded-lg text-sm grid gap-2">
          <p>Versi terbaru di server: {task.description || '(kosong)'}</p>
          <button onClick={() => { setD({ ...d, description: task.description }); setBase(task) }}>Pakai versi server</button>
          <button onClick={() => setBase({ ...base, description: task.description })}>Pertahankan versi saya</button>
        </div>}
        <input disabled={!own} placeholder="URL hasil (https://)" value={d.result_url ?? ''} onChange={e => set('result_url', e.target.value || null)} />
        {d.status === 'Terhambat' && <input disabled={!own} placeholder="Alasan terhambat" value={d.blocked_reason ?? ''} onChange={e => set('blocked_reason', e.target.value)} />}
        {(own || boss) && <button className="!bg-[#3D9A9B] text-black" disabled={clash} onClick={submit}>Simpan</button>}
        <h3 className="font-semibold">Sub-checklist</h3>
        {db.task_subitems.filter(s => s.task_id === task.id && !s.deleted_at).map(s =>
          <label key={s.id} className="flex gap-3 min-h-11 items-center"><input type="checkbox" disabled={!own} checked={s.done} onChange={() => write('task_subitems', s.id, { done: !s.done })} />{s.title}</label>)}
        {own && <form className="flex gap-2" onSubmit={async e => { e.preventDefault(); if (sub.trim() && await write('task_subitems', null, { task_id: task.id, title: sub.trim(), done: false })) setSub('') }}>
          <input className="flex-1" value={sub} onChange={e => setSub(e.target.value)} placeholder="Butir baru" /><button>Tambah</button></form>}
        <h3 className="font-semibold">Komentar</h3>
        {db.task_comments.filter(c => c.task_id === task.id).map(c =>
          <p key={c.id} className="text-sm"><b>{db.members.find(m => m.id === c.author)?.name}</b> <span className="text-[#8B949E]">{new Date(c.created_at).toLocaleString('id-ID')}</span><br />{c.body}</p>)}
        <form className="flex gap-2" onSubmit={async e => { e.preventDefault(); if (note.trim() && await write('task_comments', null, { task_id: task.id, author: me.id, body: note.trim() })) setNote('') }}>
          <input className="flex-1" value={note} onChange={e => setNote(e.target.value)} placeholder="Tulis komentar" /><button>Kirim</button></form>
        {boss && <button className="text-red-300" onClick={async () => { if (confirm('Hapus tugas ini?') && await write('tasks', task.id, { deleted_at: new Date().toISOString() })) close() }}>Hapus tugas</button>}
      </div>
    </div>
  )
}
