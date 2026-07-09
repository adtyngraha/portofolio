// PORTFOLIO STATE MANAGEMENT
const state = {
  guestbook: [],
  audioUnlocked: false
};

// Seed initial guestbook messages if empty
const DEFAULT_MESSAGES = [
  { name: "Agus Coding", email: "agus@example.com", message: "Portofolionya keren banget bang! Gaya Saweria-nya dapet banget.", timestamp: Date.now() - 600000 },
  { name: "Budi PHP", email: "budi@example.com", message: "Kotlin Compose & Laravel-nya mantap, sukses terus buat portonya!", timestamp: Date.now() - 3600000 }
];

// Web Audio API Context
let audioCtx = null;

// INITIALIZE APP WHEN DOM LOADED
document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initTheme();
  initAudioActivation();
  initMediaSharingToggle();
  initGuestbook();
});

// 1. TAB NAVIGATION LOGIC
function initTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const tabId = btn.getAttribute("data-tab");
      
      // Update active button
      tabBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      // Update visible content
      tabContents.forEach(content => {
        content.classList.remove("active");
        if (content.id === `tab-${tabId}`) {
          content.classList.add("active");
        }
      });
    });
  });
}

// 2. LIGHT / DARK MODE THEME TOGGLE
function initTheme() {
  const themeToggle = document.getElementById("theme-toggle");
  const icon = themeToggle.querySelector("i");
  
  const savedTheme = localStorage.getItem("portfolio-theme");
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  
  if (savedTheme === "dark" || (!savedTheme && systemPrefersDark)) {
    document.body.classList.add("dark-mode");
    icon.className = "fa-solid fa-sun";
  } else {
    document.body.classList.remove("dark-mode");
    icon.className = "fa-solid fa-moon";
  }

  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    
    if (document.body.classList.contains("dark-mode")) {
      icon.className = "fa-solid fa-sun";
      localStorage.setItem("portfolio-theme", "dark");
    } else {
      icon.className = "fa-solid fa-moon";
      localStorage.setItem("portfolio-theme", "light");
    }
    
    spawnEmojiParticles(themeToggle, 5, ["✨", "💡", "🌙"]);
  });
}

// 3. AUDIO ACTIVATION (BROWSER AUTOPLAY POLICY BYPASS)
function initAudioActivation() {
  const banner = document.getElementById("audio-banner");
  const btn = document.getElementById("btn-enable-audio");

  const unlockAudio = () => {
    try {
      window.AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
      
      // Play brief silence to unlock
      const buffer = audioCtx.createBuffer(1, 1, 22050);
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.start(0);
      
      state.audioUnlocked = true;
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
    
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance("");
      window.speechSynthesis.speak(u);
    }

    banner.classList.add("hidden");
    
    btn.removeEventListener("click", unlockAudio);
    document.removeEventListener("click", unlockAudioOnFirstClick);
  };

  btn.addEventListener("click", unlockAudio);

  const unlockAudioOnFirstClick = () => {
    unlockAudio();
  };
  document.addEventListener("click", unlockAudioOnFirstClick, { once: true });
}

// 4. MEDIA SHARING TOGGLE LOGIC
function initMediaSharingToggle() {
  const check = document.getElementById("share-media-check");
  const container = document.getElementById("media-input-container");
  
  if (check && container) {
    check.addEventListener("change", () => {
      container.style.display = check.checked ? "block" : "none";
      if (!check.checked) {
        document.getElementById("tip-youtube").value = "";
      }
    });
  }
}

// Helper to extract YouTube ID
function extractYouTubeId(url) {
  if (!url) return null;
  url = url.trim();
  if (url.length === 11 && !url.includes("/") && !url.includes(".")) {
    return url;
  }
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

// 5. GUESTBOOK (BUKU TAMU) LOGIC
function initGuestbook() {
  const form = document.getElementById("guestbook-form");
  
  // Load messages from localStorage
  const saved = localStorage.getItem("portfolio-guestbook-v3");
  if (saved) {
    state.guestbook = JSON.parse(saved);
  } else {
    state.guestbook = [...DEFAULT_MESSAGES];
    localStorage.setItem("portfolio-guestbook-v3", JSON.stringify(state.guestbook));
  }

  renderGuestbook();

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("guest-name").value.trim() || "Anonim";
      const email = document.getElementById("guest-email").value.trim();
      const message = document.getElementById("guest-message").value.trim();
      const youtubeUrl = document.getElementById("tip-youtube").value;
      const youtubeId = extractYouTubeId(youtubeUrl);

      // Create new message object
      const newMessage = {
        name,
        email,
        message,
        youtubeId: youtubeId || null,
        timestamp: Date.now()
      };

      // Add to array
      state.guestbook.unshift(newMessage);
      localStorage.setItem("portfolio-guestbook-v3", JSON.stringify(state.guestbook));

      // Refresh guestbook display
      renderGuestbook();

      // Trigger interactive alert effects
      playRetroChiptuneSound();
      triggerAlertNotification(name, message, youtubeId);
      spawnEmojiParticles(form, 20, ["🎉", "⭐", "🔥", "☕", "❤️"]);

      // Reset form
      form.reset();
      const mediaContainer = document.getElementById("media-input-container");
      if (mediaContainer) mediaContainer.style.display = "none";
    });
  }
}

// Render Guestbook entries
function renderGuestbook() {
  const container = document.getElementById("guestbook-list");
  if (!container) return;

  if (state.guestbook.length === 0) {
    container.innerHTML = `<p class="empty-guestbook" style="font-style: italic; text-align: center; color: #555; padding: 20px;">Belum ada pesan. Jadilah yang pertama menulis pesan di buku tamu!</p>`;
    return;
  }

  container.innerHTML = "";
  state.guestbook.forEach(entry => {
    const item = document.createElement("div");
    item.className = "tip-feed-item";
    
    // Check if youtube link is present in entry
    let youtubeEmbedHtml = "";
    if (entry.youtubeId) {
      youtubeEmbedHtml = `
        <div style="margin-top: 10px; border: 2px solid #000; border-radius: 4px; overflow: hidden; max-width: 320px; width: 100%; aspect-ratio: 16/9;">
          <iframe width="100%" height="100%" src="https://www.youtube.com/embed/${entry.youtubeId}?mute=1" frameborder="0" allow="encrypted-media" allowfullscreen></iframe>
        </div>
      `;
    }

    item.innerHTML = `
      <div class="tip-feed-header">
        <strong class="tip-feed-name">${escapeHtml(entry.name)}</strong>
        <span class="tip-feed-amount" style="color: var(--primary-color); font-size: 0.8rem; background: #000; color: #fff; padding: 2px 6px; border-radius: 4px;"><i class="fa-solid fa-pen-nib"></i> Guest</span>
      </div>
      <p class="tip-feed-msg">${escapeHtml(entry.message)}</p>
      ${youtubeEmbedHtml}
      <span class="tip-feed-time">${formatTimeAgo(entry.timestamp)}</span>
    `;
    container.appendChild(item);
  });
}

// 6. CHIPTUNE SOUND SYNTHESIS USING WEB AUDIO
function playRetroChiptuneSound() {
  if (!state.audioUnlocked || !audioCtx) return;

  try {
    const now = audioCtx.currentTime;
    
    const playTone = (freq, startTime, duration) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0.12, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration - 0.02);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    // Level-up chime sequence
    playTone(523.25, now, 0.08); // C5
    playTone(659.25, now + 0.08, 0.08); // E5
    playTone(783.99, now + 0.16, 0.08); // G5
    playTone(1046.50, now + 0.24, 0.25); // C6
  } catch (e) {
    console.error("Failed to play sound: ", e);
  }
}

// 7. ALERT POPUP AND TEXT-TO-SPEECH (TTS)
function triggerAlertNotification(name, message, youtubeId) {
  const overlay = document.getElementById("stream-overlay");
  const card = document.getElementById("overlay-card");
  const nameEl = document.getElementById("overlay-sender-name");
  const msgEl = document.getElementById("overlay-message-text");

  nameEl.textContent = name;
  msgEl.textContent = `"${message}"`;

  // Dynamic Youtube player inside popup
  let playerDiv = document.getElementById("overlay-media-player");
  if (!playerDiv) {
    playerDiv = document.createElement("div");
    playerDiv.id = "overlay-media-player";
    playerDiv.style.marginTop = "10px";
    playerDiv.style.border = "2px solid #000";
    playerDiv.style.borderRadius = "4px";
    playerDiv.style.overflow = "hidden";
    playerDiv.style.width = "100%";
    playerDiv.style.aspectRatio = "16/9";
    card.querySelector(".overlay-text-content").appendChild(playerDiv);
  }

  if (youtubeId) {
    playerDiv.style.display = "block";
    playerDiv.innerHTML = `<iframe width="100%" height="100%" src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&start=10" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  } else {
    playerDiv.style.display = "none";
    playerDiv.innerHTML = "";
  }

  // Display overlay
  overlay.style.display = "block";
  card.className = "overlay-card active flash";

  // Trigger floating elements
  const spawnInterval = setInterval(() => {
    const emojis = ["❤️", "⭐", "🎉", "🔥", "☕", "📝"];
    const randEmoji = emojis[Math.floor(Math.random() * emojis.length)];
    const dummyEl = document.createElement("div");
    dummyEl.className = "floating-emoji";
    dummyEl.style.left = `${Math.random() * 80 + 10}vw`;
    
    const drift = Math.random() * 200 - 100;
    const rot = Math.random() * 360 + 180;
    dummyEl.style.setProperty("--float-x", `${drift}px`);
    dummyEl.style.setProperty("--float-rot", `${rot}deg`);
    dummyEl.textContent = randEmoji;
    
    document.body.appendChild(dummyEl);
    setTimeout(() => dummyEl.remove(), 2500);
  }, 150);

  // Speak message out loud via Text-to-Speech (TTS)
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();

    const speechText = `${name} menulis di buku tamu! Pesan: ${message}`;
    const utterance = new SpeechSynthesisUtterance(speechText);
    
    const voices = window.speechSynthesis.getVoices();
    const indonesianVoice = voices.find(voice => voice.lang.includes("id") || voice.lang.includes("ID"));
    
    if (indonesianVoice) {
      utterance.voice = indonesianVoice;
    }
    
    utterance.lang = "id-ID";
    utterance.rate = 1.0;
    utterance.pitch = 1.1; // Cute high pitch
    
    window.speechSynthesis.speak(utterance);
  }

  // Hide overlay after 8 seconds
  setTimeout(() => {
    clearInterval(spawnInterval);
    card.classList.remove("active");
    card.classList.remove("flash");
    if (playerDiv) {
      playerDiv.style.display = "none";
      playerDiv.innerHTML = "";
    }
  }, 8000);
}

// 8. HELPER PARTICLES GENERATOR
function spawnEmojiParticles(element, count, emojis) {
  const rect = element.getBoundingClientRect();
  const startX = rect.left + rect.width / 2;
  const startY = rect.top + rect.height / 2;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "floating-emoji";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = `${startX}px`;
    el.style.top = `${startY}px`;
    
    const drift = Math.random() * 300 - 150;
    const rot = Math.random() * 360 - 180;
    el.style.setProperty("--float-x", `${drift}px`);
    el.style.setProperty("--float-rot", `${rot}deg`);
    el.style.animation = "emojiFloatUp 1.8s cubic-bezier(0.1, 0.8, 0.3, 1) forwards";
    
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }
}

// 9. TIME FORMATTER UTILS
function formatTimeAgo(timestamp) {
  const diff = Date.now() - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "Baru saja";
  if (minutes < 60) return `${minutes} menit yang lalu`;
  if (hours < 24) return `${hours} jam yang lalu`;
  return `${days} hari yang lalu`;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
