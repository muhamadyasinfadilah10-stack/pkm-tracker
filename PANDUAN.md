# Cara menjalankan
Butuh Node.js 20+. Jalankan `npm install` lalu `npm run dev`. Tanpa `.env`, aplikasi berjalan di Mode Lokal.

# Supabase (gratis)
1. Buat project di supabase.com.
2. SQL Editor: tempel isi `supabase/schema.sql`, Run.
3. Authentication > Users > Add user: email `tim@asistentani.local`, password minimal 10 karakter, centang auto confirm.
4. Authentication: matikan "Allow new users to sign up".
5. Salin `.env.example` jadi `.env`, isi Project URL dan anon/publishable key. Jangan pakai service_role.

# Deploy (Netlify atau Vercel)
1. Unggah folder ke GitHub (tanpa `.env`).
2. Import repo. Build command `npm run build`, folder hasil `dist`.
3. Isi dua variabel VITE_ di Environment Variables, lalu deploy.
4. Bagikan link ke grup WA, kirim password terpisah. Di Android: Chrome > menu > Tambahkan ke layar utama.

Project gratis bisa dijeda jika sepi 7 hari; aktifkan lagi dari dashboard.
