// 1) Supabase project details: replace these two values after creating your free project.
const SUPABASE_URL = "https://vhzmanhemehlzgkzoumt.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_QoMWTdDzPp6d_UZ28bV-BQ_UCvTQ6ES";
const BUCKET = "vtc-videos";

// Admin username is mapped to this email for Supabase password login.
const ADMIN_USERNAME = "tpvtc2026";
const ADMIN_EMAIL = "tpvtc2026@example.com";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = (id) => document.getElementById(id);
let currentVideos = [];

$("enterBtn").addEventListener("click", () => {
  $("welcome").hidden = true;
  $("site").hidden = false;
  // Browsers require a user click before playing music or speech.
  $("music").play().then(() => $("musicBtn").textContent = "Ⅱ")
    .catch(() => $("musicBtn").textContent = "▶");
  if ("speechSynthesis" in window) {
    const voice = new SpeechSynthesisUtterance("Welcome to Tamil Pasanga VTC");
    voice.rate = 0.82;
    voice.pitch = 0.65;
    speechSynthesis.cancel();
    speechSynthesis.speak(voice);
  }
  loadVideos();
});

$("musicBtn").addEventListener("click", async () => {
  if ($("music").paused) {
    try { await $("music").play(); $("musicBtn").textContent = "Ⅱ"; }
    catch { alert("Tap play again to start music."); }
  } else {
    $("music").pause(); $("musicBtn").textContent = "▶";
  }
});
$("volume").addEventListener("input", e => $("music").volume = Number(e.target.value));
$("music").volume = 0.5;

$("adminOpen").onclick = () => {
  $("loginMessage").textContent = "";
  $("loginModal").hidden = false;
};
$("loginClose").onclick = () => $("loginModal").hidden = true;
$("adminClose").onclick = () => $("adminPanel").hidden = true;
$("videoClose").onclick = closeVideo;

$("loginBtn").onclick = async () => {
  const username = $("username").value.trim();
  const password = $("password").value;
  if (username !== ADMIN_USERNAME) {
    $("loginMessage").textContent = "Wrong username or password.";
    return;
  }
  const { error } = await db.auth.signInWithPassword({ email: ADMIN_EMAIL, password });
  if (error) {
    $("loginMessage").textContent = "Login failed. Check Supabase admin setup.";
    return;
  }
  $("loginModal").hidden = true;
  $("adminPanel").hidden = false;
  $("password").value = "";
  await loadVideos();
};

$("logoutBtn").onclick = async () => {
  await db.auth.signOut();
  $("adminPanel").hidden = true;
  await loadVideos();
};

async function isAdmin() {
  const { data } = await db.auth.getSession();
  return !!data.session;
}

$("uploadBtn").onclick = async () => {
  const file = $("videoFile").files[0];
  if (!file) { $("uploadMessage").textContent = "Choose a video first."; return; }
  if (!file.type.startsWith("video/")) {
    $("uploadMessage").textContent = "Please choose a video file.";
    return;
  }
  if (file.size > 50 * 1024 * 1024) {
    $("uploadMessage").textContent = "Free upload limit is 50 MB per video.";
    return;
  }
  $("uploadBtn").disabled = true;
  $("uploadMessage").textContent = "Uploading... please wait.";
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const { error: storageError } = await db.storage.from(BUCKET).upload(safeName, file, {
    cacheControl: "3600", upsert: false, contentType: file.type
  });
  if (storageError) {
    $("uploadMessage").textContent = storageError.message;
    $("uploadBtn").disabled = false;
    return;
  }
  const { data: publicData } = db.storage.from(BUCKET).getPublicUrl(safeName);
  const { error: rowError } = await db.from("videos").insert({
    title: "TAMIL PASANGA VTC AI",
    file_path: safeName,
    video_url: publicData.publicUrl
  });
  if (rowError) {
    await db.storage.from(BUCKET).remove([safeName]);
    $("uploadMessage").textContent = rowError.message;
  } else {
    $("uploadMessage").textContent = "Video uploaded successfully!";
    $("videoFile").value = "";
    await loadVideos();
  }
  $("uploadBtn").disabled = false;
};

async function loadVideos() {
  const { data, error } = await db.from("videos")
    .select("id,title,file_path,video_url,created_at")
    .order("created_at", { ascending: false });
  if (error) {
    $("emptyMessage").textContent = "Connect Supabase to load the video gallery.";
    return;
  }
  currentVideos = data || [];
  $("gallery").replaceChildren();
  $("adminList").replaceChildren();
  $("emptyMessage").hidden = currentVideos.length > 0;

  const admin = await isAdmin();
  currentVideos.forEach(video => {
    const item = document.createElement("div");
    item.className = "video-item";
    const circle = document.createElement("button");
    circle.className = "circle-thumb";
    circle.type = "button";
    circle.setAttribute("aria-label", "Play video");
    const thumb = document.createElement("video");
    thumb.src = video.video_url;
    thumb.muted = true;
    thumb.playsInline = true;
    thumb.preload = "metadata";
    thumb.addEventListener("loadedmetadata", () => {
      try { thumb.currentTime = Math.min(1, thumb.duration || 1); } catch {}
    }, { once: true });
    circle.append(thumb);
    circle.onclick = () => openVideo(video);
    const title = document.createElement("strong");
    title.textContent = video.title;
    item.append(circle, title);
    $("gallery").append(item);

    if (admin) {
      const row = document.createElement("div");
      row.className = "admin-row";
      const name = document.createElement("span");
      name.textContent = video.title;
      const edit = document.createElement("button");
      edit.className = "small-btn";
      edit.textContent = "EDIT TITLE";
      edit.onclick = () => editVideoTitle(video);
      const del = document.createElement("button");
      del.className = "small-btn";
      del.textContent = "DELETE";
      del.onclick = () => deleteVideo(video);
      row.append(name, edit, del);
      $("adminList").append(row);
    }
  });
}

function openVideo(video) {
  $("bigVideo").src = video.video_url;
  $("downloadLink").href = video.video_url;
  $("downloadLink").download = "TAMIL-PASANGA-VTC-AI";
  $("videoModal").hidden = false;
  $("bigVideo").play().catch(() => {});
}
function closeVideo() {
  $("bigVideo").pause();
  $("bigVideo").removeAttribute("src");
  $("bigVideo").load();
  $("videoModal").hidden = true;
}
async function editVideoTitle(video) {
  const nextTitle = prompt("Enter video title:", video.title);
  if (nextTitle === null) return;
  const title = nextTitle.trim();
  if (!title) { alert("Title cannot be empty."); return; }
  const { error } = await db.from("videos").update({ title }).eq("id", video.id);
  if (error) { alert(error.message); return; }
  await loadVideos();
}

async function deleteVideo(video) {
  if (!confirm("Delete this video?")) return;
  const { error: storageError } = await db.storage.from(BUCKET).remove([video.file_path]);
  if (storageError) { alert(storageError.message); return; }
  const { error } = await db.from("videos").delete().eq("id", video.id);
  if (error) alert(error.message);
  await loadVideos();
}

// Refresh the gallery after login/logout changes.
db.auth.onAuthStateChange(() => {
  if (!$("site").hidden) loadVideos();
});
