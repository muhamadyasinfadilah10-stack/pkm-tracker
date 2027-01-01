import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Home,ListChecks,Link,BookOpen,Settings} from 'lucide-react'
import './index.css'
import {MEMBERS,STATUS,CATS,CLUSTERS,sb,EMAIL,patch,state,start,error,Item,Data} from './data'
const COL=['#94a3b8','#e0b25c','#5A8DEE','#6fae8f']
const uid=()=>crypto.randomUUID()
const safe=(u:string)=>/^https?:\/\//i.test(u)?u:undefined
const copy=(t:string)=>navigator.clipboard.writeText(t).then(()=>alert('Tersalin ✓'))

function App(){
 const [,tick]=useState(0),[auth,setAuth]=useState(!sb),[pw,setPw]=useState('')
 const [me,setMe]=useState(localStorage.getItem('me')||''),[tab,setTab]=useState(0),[pic,setPic]=useState('Semua'),[open,setOpen]=useState('')
 useEffect(()=>{if(!sb)return;const s=sb.auth.onAuthStateChange((_,x)=>setAuth(!!x));return()=>s.data.subscription.unsubscribe()},[])
 useEffect(()=>{if(auth)return start(()=>tick(n=>n+1))},[auth])
 const pick=(m:string)=>{localStorage.setItem('me',m);setMe(m)}
 if(!auth)return <form className="max-w-sm mx-auto p-6 space-y-3" onSubmit={async e=>{e.preventDefault();const r=await sb!.auth.signInWithPassword({email:EMAIL,password:pw});if(r.error)alert('Belum bisa masuk: '+r.error.message)}}><h1 className="text-xl">Password tim</h1><input type="password" value={pw} onChange={e=>setPw(e.target.value)}/><button className="main w-full">Masuk</button></form>
 if(!me)return <div className="max-w-sm mx-auto p-6 space-y-3"><h1 className="text-xl">Siapa yang sedang membuka?</h1>{Object.entries(MEMBERS).map(([m,r])=><button key={m} className="card w-full text-left" onClick={()=>pick(m)}><b>{m}</b><div className="mute">{r}</div></button>)}</div>
 const {items,pending}=state(),of=(k:string)=>items.filter(x=>x.kind===k)
 const tasks=of('task').sort((a,b)=>(a.data.order??99)-(b.data.order??99)),set=of('set')[0]?.data||{}
 const done=(l:Item[])=>l.filter(t=>t.data.status==='Selesai').length
 const pct=tasks.length?Math.round(done(tasks)/tasks.length*100):0
 const days=set.deadline?Math.round((Date.parse(set.deadline)-Date.parse(new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jakarta'})))/864e5):null
 const up=(x:Item,p:Data,log?:string)=>{patch(x.id,x.kind,p);if(log)patch(uid(),'log',{text:`${me} ${log}`,at:Date.now()})}
 const rank=(t:Item)=>(t.data.status==='Dikerjakan'?'0':'1')+(t.data.due||'9999')
 const next=tasks.filter(t=>t.data.pic===me&&t.data.status!=='Selesai'&&t.data.status!=='Review').sort((a,b)=>rank(a).localeCompare(rank(b)))
 const Card=(t:Item)=>{const s=STATUS.indexOf(t.data.status),d=t.data,o=open===t.id
  return <div key={t.id} className="card space-y-2" style={{borderLeft:`4px solid ${COL[s]}`}}>
   <button className="text-left w-full !border-0 !p-0" onClick={()=>setOpen(o?'':t.id)}><b>{d.title}</b><div className="mute text-sm">{d.pic}, {d.cat}{d.due&&`, tenggat ${d.due}`}</div></button>
   <select aria-label="Status" value={d.status} style={{color:COL[s]}} onChange={e=>up(t,{status:e.target.value},`mengubah “${d.title}” ke ${e.target.value}`)}>{STATUS.map(x=><option key={x}>{x}</option>)}</select>
   {o&&<div className="space-y-2">
    {([['title','Judul'],['desc','Deskripsi'],['result','Link hasil kerja'],['checks','Langkah kecil (satu per baris, awali x jika selesai)'],['notes','Catatan review']] as const).map(([k,l])=><label key={k} className="block text-sm mute">{l}<textarea key={d[k]} rows={k==='result'?1:2} defaultValue={d[k]} onBlur={e=>e.target.value!==(d[k]||'')&&up(t,{[k]:e.target.value,by:me})}/></label>)}
    <input type="date" aria-label="Tenggat" value={d.due||''} onChange={e=>up(t,{due:e.target.value})}/>
    <select aria-label="PIC" value={d.pic} onChange={e=>up(t,{pic:e.target.value})}>{Object.keys(MEMBERS).map(x=><option key={x}>{x}</option>)}</select>
    <select aria-label="Kategori" value={d.cat} onChange={e=>up(t,{cat:e.target.value})}>{CATS.map(x=><option key={x}>{x}</option>)}</select>
    {safe(d.result)&&<a className="underline block" href={d.result} target="_blank" rel="noreferrer">Buka hasil</a>}
    <button onClick={()=>confirm('Hapus tugas ini?')&&up(t,{deleted:true},`menghapus “${d.title}”`)}>Hapus tugas</button></div>}
  </div>}
 const recap=()=>copy(`*Progres PKM-KC: ${pct}%*\n`+Object.keys(MEMBERS).map(m=>{const l=tasks.filter(t=>t.data.pic===m);return `${m}: ${done(l)}/${l.length}`}).join('\n')+['Review','Belum Mulai'].map(s=>`\n\n_${s}_\n`+tasks.filter(t=>t.data.status===s).map(t=>`- ${t.data.title} (${t.data.pic})`).join('\n')).join(''))
 const add=(kind:string,data:Data)=>patch(uid(),kind,data)
 const views=[
  <><h1 className="text-2xl">Halo, {me} 👋</h1>
   {next[0]?<><p>Kerjakan ini dulu:</p>{Card(next[0])}</>:<p className="card">Tidak ada tugas yang menunggumu.</p>}
   <div className="card"><b>{pct}% selesai</b><progress className="w-full" value={pct} max={100}/><p className="mute">{days===null?'Atur deadline di Pengaturan':days<0?`Terlambat ${-days} hari`:`${days} hari lagi`}</p></div>
   <div className="grid grid-cols-2 gap-2">{Object.keys(MEMBERS).map(m=>{const l=tasks.filter(t=>t.data.pic===m);return <button key={m} className="card text-left" onClick={()=>{setPic(m);setTab(1)}}><b>{m}</b><div className="mute text-sm">{done(l)}/{l.length} selesai</div><progress className="w-full" value={done(l)} max={l.length||1}/><div className="text-xs truncate">{l.find(t=>t.data.status==='Dikerjakan')?.data.title}</div></button>})}</div>
   <button className="main w-full" onClick={recap}>Salin rekap ke WhatsApp</button>
   <h2>Aktivitas terbaru</h2>{of('log').sort((a,b)=>b.data.at-a.data.at).slice(0,15).map(l=><p key={l.id} className="text-sm mute">{l.data.text} ({new Date(l.data.at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})})</p>)}</>,
  <><select aria-label="Filter PIC" value={pic} onChange={e=>setPic(e.target.value)}>{['Semua',...Object.keys(MEMBERS)].map(x=><option key={x}>{x}</option>)}</select>
   <button className="main w-full" onClick={()=>{const id=uid();patch(id,'task',{title:'Tugas baru',pic:me,cat:CATS[0],status:STATUS[0]});setPic(me);setOpen(id)}}>Tambah tugas</button>
   {tasks.filter(t=>pic==='Semua'||t.data.pic===pic).map(Card)}</>,
  <>{of('link').map(l=><div key={l.id} className="card space-y-2"><b>{l.data.title}</b>{!l.data.url&&<span className="mute text-sm"> (belum diisi)</span>}<input key={l.data.url} defaultValue={l.data.url} placeholder="https://" onBlur={e=>e.target.value!==l.data.url&&up(l,{url:e.target.value})}/><div className="flex gap-2">{safe(l.data.url)&&<><a className="btn py-2" href={l.data.url} target="_blank" rel="noreferrer">Buka</a><button onClick={()=>copy(l.data.url)}>Salin link</button></>}<button onClick={()=>confirm('Hapus link?')&&up(l,{deleted:true})}>Hapus</button></div></div>)}
   <button className="main w-full" onClick={()=>{const t=prompt('Nama link');if(t)add('link',{title:t,url:''})}}>Tambah link</button></>,
  <><h2>Jurnal (target tim 15–20)</h2>{CLUSTERS.map(([c,n],i)=>{const l=of('journal').filter(j=>j.data.c===i);return <div key={c} className="card"><b>{c}</b><p className="mute">{l.length} dari minimal {n}</p>{l.map(j=><p key={j.id} className="text-sm">{safe(j.data.url)?<a className="underline" href={j.data.url} target="_blank" rel="noreferrer">{j.data.title}</a>:j.data.title} ({j.data.year}) <button onClick={()=>confirm('Hapus jurnal?')&&up(j,{deleted:true})}>Hapus</button></p>)}<button onClick={()=>{const title=prompt('Judul jurnal');if(!title)return;const year=Number(prompt('Tahun (2017–2027)'));if(year<2017||year>2027)return alert('Tahun harus 2017–2027');add('journal',{c:i,title,year,url:prompt('Link atau DOI (https://…)')||''})}}>Tambah jurnal</button></div>})}
   <h2>Ceklis kepatuhan</h2>{of('check').sort((a,b)=>a.id.localeCompare(b.id)).map(c=><label key={c.id} className="card flex gap-3"><input type="checkbox" checked={c.data.done} onChange={e=>up(c,{done:e.target.checked,by:me})}/><span>{c.data.title}{c.data.done&&<small className="mute block">oleh {c.data.by}</small>}</span></label>)}</>,
  <><h2>Pengaturan</h2><label className="block">Judul proyek<textarea key={set.title} defaultValue={set.title} onBlur={e=>patch('s','set',{title:e.target.value})}/></label><label className="block">Deadline internal<input type="date" value={set.deadline||''} onChange={e=>patch('s','set',{deadline:e.target.value})}/></label>
   <button onClick={()=>pick('')}>Ganti profil</button>
   <button onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({v:1,items})]));a.download='backup-pkm.json';a.click()}}>Export JSON</button>
   <label className="block">Import JSON (digabung)<input type="file" accept=".json" onChange={async e=>{try{const j=JSON.parse(await e.target.files![0].text());if(j.v!==1||!Array.isArray(j.items))throw 0;if(confirm(`Gabungkan ${j.items.length} data?`))j.items.forEach((x:Item)=>patch(x.id,x.kind,x.data))}catch{alert('File backup tidak valid')}}}/></label>
   {sb&&<button onClick={()=>sb!.auth.signOut()}>Keluar dari HP ini</button>}</>]
 return <main className="max-w-xl mx-auto p-4 pb-28 space-y-3">
  <p className="text-sm mute">{!sb?'Mode Lokal (Preview), data hanya di perangkat ini':error||(pending?`${navigator.onLine?'Menyimpan':'Offline'}: ${pending} perubahan menunggu`:'Tersinkron ✓')}</p>
  {views[tab]}
  <nav className="fixed bottom-0 inset-x-0 flex justify-around bg-[#161A1E] border-t border-[#252B33] pb-[env(safe-area-inset-bottom)]">{([[Home,'Ringkasan'],[ListChecks,'Tugas'],[Link,'Dokumen'],[BookOpen,'Jurnal'],[Settings,'Atur']] as const).map(([I,l],i)=><button key={l} className="!border-0 !px-2 py-2 text-xs flex flex-col items-center" style={{color:tab===i?'#3D9A9B':'#8B949E'}} onClick={()=>setTab(i)}><I size={20}/>{l}</button>)}</nav>
 </main>}
createRoot(document.getElementById('root')!).render(<App/>)
