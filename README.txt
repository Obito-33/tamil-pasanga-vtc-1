TAMIL PASANGA VTC - SUPABASE WEBSITE

WHAT IS INCLUDED
- index.html, style.css, script.js
- assets/vtc-background.jpg (your original background)
- assets/theme.mp3 (your music)
- supabase-setup.sql (database and storage policies)

ALREADY CONNECTED
- Supabase Project URL is filled into script.js.
- Publishable key is filled into script.js.
- The publishable key is intended for browser use. Never put a Supabase secret/service_role key in this website.

IMPORTANT: FINISH SUPABASE SETUP
1. Open Supabase > SQL Editor > New Query.
2. Open supabase-setup.sql from this ZIP, copy all its contents, paste into SQL Editor, and click Run.
   This is a migration: it adds the file_path column needed by uploads and creates the required policies.
3. Confirm Storage has a public bucket named vtc-videos. The SQL also ensures its settings.
4. In Authentication > Users, create the admin user:
   Email: tpvtc2026@example.com
   Password: use the password you chose. Do not share it.
   Disable public sign-ups in Authentication settings.
5. Copy that user's UID. In SQL Editor run:
   insert into public.vtc_admins(user_id) values ('PASTE-UID-HERE')
   on conflict do nothing;
   If you already inserted the same UID, no need to run it again.
6. Save the website folder and upload its CONTENTS (index.html, style.css, script.js, assets folder) to a GitHub repository.
7. Enable GitHub Pages: repository Settings > Pages > Deploy from a branch > main > /(root).
8. Open the published site. Admin username: tpvtc2026. Password: the password set for the Supabase auth user.

FEATURES
- Welcome screen and Enter Website button.
- Top-right music play/pause and volume control.
- Admin login, upload, view, edit title and delete.
- Public video gallery; click a round video preview to open the player.
- Public download link.
- Default title for new uploads: TAMIL PASANGA VTC AI.
- Contact number: 9361800671.

LIMITS / SAFETY
- The bucket is public so anyone can view/download video URLs, as requested.
- Only authenticated users whose UID is in vtc_admins can upload, edit database titles, or delete.
- Do not share the Supabase secret key, database password, or admin password.
- The website rejects uploads over 50 MB. Supabase Free storage/bandwidth are limited and can change; this is not unlimited storage.
- Public video URLs can be copied; a website cannot prevent screen recording.
- Browser speech synthesis voice depends on the visitor's device/browser; a guaranteed deep male voice needs a separately supplied audio recording.
