import {createClient} from '@supabase/supabase-js'
export const MEMBERS:Record<string,string>={Yasin:'Ketua, AI & arsitektur PWA',Tazki:'Kalibrasi kamera & QA',Vira:'Riset, penulisan & admin',Antung:'Lapangan, humas & publikasi'}
export const STATUS=['Belum Mulai','Dikerjakan','Review','Selesai']
export const CATS=['Bab 1','Bab 2','Bab 3','Bab 4 & RAB','Lampiran','Koordinasi & Luaran']
export const CLUSTERS:[string,number][]=[['Colorimetry & CIELAB tanah',3],['Keasaman, fiksasi P & jeda dolomit-Urea 14 hari',3],['Edge AI daun offline MobileNetV2/ONNX',3],['BWD digital & pupuk presisi',2],['PWA offline-first & kalibrasi kamera',2],['Adopsi digital & willingness to pay petani',2]]
export type Data=Record<string,any>
export type Item={id:string,kind:string,data:Data}
const T:Record<string,[string,number][]>={
Yasin:[['Finalisasi judul, Bab 1.2–1.4 (Rumusan Masalah, Tujuan, Manfaat & Luaran)',0],['Buat mockup 4–5 layar di Figma (Beranda Lahan, Scan Warna Tanah, Hasil Fiksasi P, Kalkulator Dosis, Scan Daun) & alur navigasi',4],['Tulis Bab 3: arsitektur PWA offline-first (React, Vite, Tailwind, IndexedDB, ONNX Runtime Web) & sistem pakar lokal (jeda dolomit-Urea 14 hari, tumbak, BWD digital)',2],['Rekap uji awal NEURONE Bio-pH Engine (3-4-1; akurasi 97,50%, presisi 95,12%, recall 100%) + matriks evaluasi',2],['Review akhir substansi & tanda tangan Surat Pernyataan Ketua bermeterai',4]],
Tazki:[['Rancang kartu/mini-box kalibrasi CIELAB non-elektronik berbiaya rendah',2],['Susun protokol uji silang 25–30 sampel tanah (lab/PUTK) & kebutuhan bahan',3],['Diagram blok (Kamera → CIELAB & ONNX → Bio-pH → Sistem Pakar) & skenario black-box offline',4]],
Vira:[['Unduh Panduan PKM terbaru & cek format/jadwal internal UBSI Tasikmalaya',5],['Kumpulkan jurnal 2017–2027 cluster 1–5 & rapikan sitasi Mendeley/Zotero',1],['Tulis Bab 1.1 Latar Belakang (data BPS/Kementan & jurnal)',0],['Tulis Bab 2 & verifikasi State of the Art (vs TaniScan, RiTx Jinawi, Plantix, Tanipod)',1],['Susun RAB (tanpa aset tetap/honor) & justifikasi anggaran',3],['Gabungkan naskah, Daftar Isi otomatis & audit PDF H-2',4]],
Antung:[['Hubungi calon dosen pendamping & jadwalkan bimbingan',5],['Koordinasi PPL/Gapoktan Tasikmalaya & survei tarif lab 25–30 sampel',5],['Daftar wawancara, kuesioner usability Likert 1–5 & review bahasa UI',2],['Rencana media sosial & dokumentasi (luaran wajib)',5],['Kumpulkan biodata bertanda tangan tim + dosen',4],['Cari jurnal cluster 6 + data pendukung BPS/Kementan',1],['Susun bar-chart jadwal 4 bulan',3]]}
const seed:Item[]=[
...Object.entries(T).flatMap(([pic,l])=>l.map(([title,c],i)=>({id:`t-${pic}-${i}`,kind:'task',data:{title,pic,cat:CATS[c],status:STATUS[0],order:i}}))),
...['Folder Google Drive Utama','Google Docs Master Proposal','Folder Jurnal Vira','Mockup Figma / Diagram','Sheet RAB & Justifikasi','Akun Media Sosial PKM-KC'].map((title,i)=>({id:'l-'+i,kind:'link',data:{title,url:''}})),
...['Cek Panduan PKM terbaru & jadwal internal UBSI','Batas halaman inti','Font, margin & spasi','Konsistensi sitasi','Nol aset tetap & nol honorarium di RAB','Biodata bertanda tangan (4 anggota + dosen)','Surat Pernyataan Ketua bermeterai','Lampiran Gambaran Teknologi','Audit akhir PDF H-2'].map((title,i)=>({id:'c-'+i,kind:'check',data:{title,done:false}})),
{id:'s',kind:'set',data:{title:'Asisten Tani: Prototipe Web App PWA Offline-First Berbasis Machine Learning Colorimetry dan Deep Learning untuk Diagnostik Tanah Presisi',deadline:''}}]

const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY
export const sb=url&&key?createClient(url,key):null
export const EMAIL='tim@asistentani.local'
const load=<V,>(k:string,d:V):V=>{try{return JSON.parse(localStorage.getItem(k)!)??d}catch{return d}}
let items:Item[]=load('items',sb?[]:seed)
let queue:{id:string,kind:string,patch:Data}[]=load('queue',[])
export let error=''
let notify=()=>{}
const save=()=>{try{localStorage.setItem('items',JSON.stringify(items));localStorage.setItem('queue',JSON.stringify(queue))}catch{error='Penyimpanan HP penuh'}notify()}
const merge=(id:string,kind:string,p:Data)=>{const o=items.find(x=>x.id===id);const n={id,kind,data:{...o?.data,...p}};items=o?items.map(x=>x.id===id?n:x):[...items,n]}
export const state=()=>({items:items.filter(x=>!x.data.deleted),pending:queue.length})
export function patch(id:string,kind:string,p:Data){merge(id,kind,p);if(sb)queue.push({id,kind,patch:p});save();flush()}
let busy=false
async function flush(){if(!sb||busy)return;busy=true
 while(queue.length){const q=queue[0];const {error:e}=await sb.rpc('patch_item',{p_id:q.id,p_kind:q.kind,p_patch:q.patch});if(e){error='Belum terkirim: '+e.message;break}queue.shift();error='';save()}
 busy=false;notify()}
async function pull(){if(!sb)return;await flush()
 const q=()=>sb!.from('items').select('id,kind,data')
 let r=await q();if(!r.error&&!r.data.length){await sb.from('items').upsert(seed,{onConflict:'id',ignoreDuplicates:true});r=await q()}
 if(r.error){error='Gagal memuat: '+r.error.message}else{items=r.data;queue.forEach(x=>merge(x.id,x.kind,x.patch));error=''}save()}
export function start(cb:()=>void){notify=cb;if(!sb)return()=>{}
 const ch=sb.channel('items').on('postgres_changes',{event:'*',schema:'public',table:'items'},()=>pull()).subscribe(s=>{if(s==='SUBSCRIBED')pull()})
 addEventListener('online',pull);addEventListener('focus',pull);pull()
 return()=>{sb!.removeChannel(ch);removeEventListener('online',pull);removeEventListener('focus',pull)}}
