const menuButton = document.getElementById("menuButton");
const navigation = document.getElementById("navigation");

menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", isOpen);
  menuButton.textContent = isOpen ? "×" : "☰";
});

const currentPage = location.pathname.split("/").pop() || "index.html";

document.querySelectorAll(".navigation a").forEach(link => {
  if (link.getAttribute("href") === currentPage) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
});

const themeButton = document.getElementById("themeButton");

if (localStorage.getItem("umi-theme") === "dark") {
  document.body.classList.add("dark");
  themeButton.textContent = "☀";
}

themeButton.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("umi-theme", isDark ? "dark" : "light");
  themeButton.textContent = isDark ? "☀" : "☾";
});

const photoDialog = document.getElementById("photoDialog");

if (photoDialog) {
  const largePhoto = document.getElementById("largePhoto");
  const closeDialog = document.getElementById("closeDialog");

  document.querySelectorAll(".photo-button").forEach(button => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      largePhoto.src = image.src;
      largePhoto.alt = image.alt;
      photoDialog.showModal();
    });
  });

  closeDialog.addEventListener("click", () => photoDialog.close());

  photoDialog.addEventListener("click", event => {
    if (event.target === photoDialog) photoDialog.close();
  });
}
(() => {
  const ring = document.getElementById("memoryRing");
  const stage = document.getElementById("memoryStage");
  if (!ring || !stage) return;

  // Replace these sample paths/captions with photos and details Umi has approved.
  // Put the image files in: assets/images/
  const memories = [
    { image: "Umie1.JPEG", title: "A little moment", date: "" },
    { image: "Umie2.JPEG", title: "A happy day", date: "" },
    { image: "Umie3.JPEG", title: "Together", date: "" },
    { image: "Umie4.JPEG", title: "A lovely memory", date: "" },
    { image: "Umie5.JPEG", title: "Little joys", date: "" },
    { image: "Umie6.JPEG", title: "A special day", date: "" },
    { image: "Umie7.JPEG", title: "Good times", date: "" },
    { image: "Umie8.JPEG", title: "One to remember", date: "" },
    { image: "Umie9.JPEG", title: "A little adventure", date: "" },
    { image: "Umie10.JPEG", title: "A precious moment", date: "" }
  ];

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cards = [];
  let angle = 0;
  let speed = reducedMotion ? 0 : 0.045;
  let paused = reducedMotion;
  let dragging = false;
  let moved = false;
  let startX = 0;
  let lastX = 0;
  let lastTime = 0;
  let momentum = 0;
  let activeIndex = 0;
  let surpriseTimer;
  let messageTimer;

  const count = document.getElementById("memoryCount");
  const message = document.getElementById("memoryMessage");
  const dialog = document.getElementById("memoryDialog");
  const dialogImage = document.getElementById("dialogImage");
  const dialogTitle = document.getElementById("dialogTitle");
  const dialogCaption = document.getElementById("dialogCaption");
  const dialogDate = document.getElementById("dialogDate");

  function buildGallery() {
    ring.innerHTML = "";
    cards.length = 0;
    count.textContent = `${memories.length} little memories ♡`;

    memories.forEach((memory, index) => {
      const position = document.createElement("div");
      position.className = "memory-card-position";
      const floatLayer = document.createElement("div");
      floatLayer.className = "memory-card-float";
      floatLayer.style.setProperty("--float-time", `${3.4 + (index % 5) * 0.45}s`);
      floatLayer.style.setProperty("--float-delay", `${-index * 0.28}s`);

      const button = document.createElement("button");
      button.className = "memory-polaroid";
      button.type = "button";
      button.setAttribute("aria-label", `View memory: ${memory.title}`);
      button.style.setProperty("--tilt", `${(index % 5 - 2) * 1.2}deg`);

      const image = document.createElement("img");
      image.className = "memory-photo";
      image.src = memory.image;
      image.alt = memory.title;
      image.loading = "lazy";
      image.onerror = () => {
        image.replaceWith(Object.assign(document.createElement("span"), {
          className: "memory-photo-fallback",
          textContent: "Add your photo"
        }));
      };

      const caption = document.createElement("span");
      caption.className = "memory-caption";
      caption.textContent = memory.title;

      const sticker = document.createElement("span");
      sticker.className = "memory-sticker";
      sticker.setAttribute("aria-hidden", "true");
      sticker.textContent = ["♡", "✦", "✿", "♥"][index % 4];

      button.append(image, caption, sticker);
      floatLayer.appendChild(button);
      position.appendChild(floatLayer);
      ring.appendChild(position);
      cards.push(position);

      button.addEventListener("click", () => {
        if (moved) return;
        openMemory(index);
      });
    });

    layoutCards();
  }

  function layoutCards() {
    const radius = parseFloat(getComputedStyle(document.querySelector(".memory-gallery"))
      .getPropertyValue("--gallery-radius")) || 340;

    cards.forEach((card, index) => {
      const cardAngle = (360 / cards.length) * index;
      card.style.transform = `rotateY(${cardAngle}deg) translateZ(${radius}px)`;
    });
  }

  function animate() {
    if (!document.hidden && !dragging) {
      if (!paused) angle += speed;
      if (Math.abs(momentum) > 0.001) {
        angle += momentum;
        momentum *= 0.94;
      }
      ring.style.transform = `rotateY(${angle}deg)`;
    }
    requestAnimationFrame(animate);
  }

  function showMessage(text) {
    message.textContent = text;
    message.classList.add("show");
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => message.classList.remove("show"), 2300);
  }

  function openMemory(index) {
    if (!memories.length || !dialog) return;
    activeIndex = (index + memories.length) % memories.length;
    const memory = memories[activeIndex];

    paused = true;
    document.getElementById("spinToggle").textContent = "▶ Play";
    dialogImage.src = memory.image;
    dialogImage.alt = memory.title;
    dialogTitle.textContent = memory.title;
    dialogCaption.textContent = memory.caption;
    dialogDate.textContent = memory.date || "";
    dialogDate.hidden = !memory.date;

    if (!dialog.open) dialog.showModal();
  }

  function closeMemory() {
    if (dialog.open) dialog.close();
    paused = false;
    document.getElementById("spinToggle").textContent = "Ⅱ Pause";
  }

  function changeMemory(direction) {
    openMemory(activeIndex + direction);
  }

  document.getElementById("spinToggle").addEventListener("click", event => {
    paused = !paused;
    event.currentTarget.textContent = paused ? "▶ Play" : "Ⅱ Pause";
  });

  document.getElementById("rotateLeft").addEventListener("click", () => {
    angle -= 28;
    ring.style.transform = `rotateY(${angle}deg)`;
  });

  document.getElementById("rotateRight").addEventListener("click", () => {
    angle += 28;
    ring.style.transform = `rotateY(${angle}deg)`;
  });

  document.getElementById("slowSpin").addEventListener("click", () => {
    speed = reducedMotion ? 0 : 0.045;
    paused = false;
    document.getElementById("spinToggle").textContent = "Ⅱ Pause";
    showMessage("Back to a gentle little spin ♡");
  });

  document.getElementById("surpriseSpin").addEventListener("click", () => {
    speed = 0.22;
    paused = false;
    document.getElementById("spinToggle").textContent = "Ⅱ Pause";
    showMessage("A little magical spin! ✦");
    clearTimeout(surpriseTimer);
    surpriseTimer = setTimeout(() => {
      speed = reducedMotion ? 0 : 0.045;
    }, 2200);
  });

  document.getElementById("heartBurst").addEventListener("click", () => {
    const messages = [
      "A memory worth keeping ♡",
      "Little moments, big happiness.",
      "Some memories never fade.",
      "Made of moments and love."
    ];
    showMessage(messages[Math.floor(Math.random() * messages.length)]);
    document.querySelector(".memory-gallery").classList.remove("is-glowing");
    void document.querySelector(".memory-gallery").offsetWidth;
    document.querySelector(".memory-gallery").classList.add("is-glowing");

    for (let i = 0; i < 12; i++) {
      const heart = document.createElement("span");
      heart.className = "heart-pop";
      heart.textContent = i % 2 ? "♡" : "♥";
      heart.style.left = `${42 + Math.random() * 16}%`;
      heart.style.top = "48%";
      heart.style.setProperty("--dx", `${(Math.random() - .5) * 220}px`);
      stage.appendChild(heart);
      setTimeout(() => heart.remove(), 1000);
    }
  });

  document.getElementById("dialogClose").addEventListener("click", closeMemory);
  document.getElementById("dialogPrev").addEventListener("click", () => changeMemory(-1));
  document.getElementById("dialogNext").addEventListener("click", () => changeMemory(1));
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeMemory();
  });
  dialog.addEventListener("close", () => {
    paused = false;
    document.getElementById("spinToggle").textContent = "Ⅱ Pause";
  });

  stage.addEventListener("pointerdown", event => {
    if (event.target.closest(".memory-polaroid")) return;
    dragging = true;
    moved = false;
    startX = lastX = event.clientX;
    lastTime = performance.now();
    momentum = 0;
    stage.classList.add("is-dragging");
    stage.setPointerCapture(event.pointerId);
  });

  stage.addEventListener("pointermove", event => {
    if (!dragging) return;
    const now = performance.now();
    const delta = event.clientX - lastX;
    if (Math.abs(event.clientX - startX) > 5) moved = true;
    angle += delta * 0.32;
    momentum = (delta / Math.max(1, now - lastTime)) * 7;
    lastX = event.clientX;
    lastTime = now;
    ring.style.transform = `rotateY(${angle}deg)`;
  });

  function stopDragging() {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove("is-dragging");
    setTimeout(() => { moved = false; }, 80);
  }

  stage.addEventListener("pointerup", stopDragging);
  stage.addEventListener("pointercancel", stopDragging);
  stage.addEventListener("lostpointercapture", stopDragging);

  document.addEventListener("keydown", event => {
    if (!dialog.open) return;
    if (event.key === "ArrowLeft") changeMemory(-1);
    if (event.key === "ArrowRight") changeMemory(1);
  });

  const decorationArea = document.getElementById("magicDecorations");
  const symbols = ["♡", "✦", "✧", "·", "✿"];
  const particleCount = window.innerWidth < 600 ? 8 : 16;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("span");
    particle.className = "magic-bit";
    particle.textContent = symbols[i % symbols.length];
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty("--duration", `${8 + Math.random() * 9}s`);
    particle.style.setProperty("--delay", `${-Math.random() * 15}s`);
    particle.style.fontSize = `${10 + Math.random() * 13}px`;
    decorationArea.appendChild(particle);
  }

  window.addEventListener("resize", layoutCards);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) momentum = 0;
  });

  buildGallery();
  requestAnimationFrame(animate);
})();
const interestSongs = [
  {
    id: 1,
    title: "Keep Me",
    artist: "Novo Amor",
    category: "comfort",
    audioSource: "Novo Amor - Keep Me (official audio).mp3",
    note: "a song that can keep acompanying her."
  },
  {
    id: 2,
    title: "La La Lost You",
    artist: "NIKI",
    category: "night",
    audioSource: "NIKI - La La Lost You (Official Video).mp3",
    note: "a song that comfort Me when I feel sad."
  },
  {
    id: 3,
    title: "No Lie",
    artist: "Sean Paul ft Dua Lipa",
    category: "happy",
    audioSource: "Sean Paul - No Lie ft. Dua Lipa.mp3",
    note: "a song that keep Me happy."
  },
  {
    id: 4,
    title: "I Dont Wanna Live Forever",
    artist: "ZAYN, Taylor Swift",
    category: "nostalgia",
    audioSource: "ZAYN, Taylor Swift - I Donâ__t Wanna Live Forever (Fifty Shades Darker).mp3",
    note: "a song with a nostalgic feeling."
  },
  {
    id: 5,
    title: "I Like Me Better",
    artist: "Lauv",
    category: "repeat",
    audioSource: "Lauv - I Like Me Better [Official Audio].mp3",
    note: "a song that is nice to hear again."
  }
];

const soundtrackSection = document.querySelector(".soundtrack-section");

if (soundtrackSection) {
  const songList = document.getElementById("songList");
  const interestAudio = document.getElementById("interestAudio");
  const interestPlay = document.getElementById("interestPlay");
  const interestProgress = document.getElementById("interestProgress");
  const interestMessage = document.getElementById("interestPlayerMessage");

  let currentCategory = "all";
  let currentIndex = 0;

  function visibleSongs() {
    return currentCategory === "all"
      ? interestSongs
      : interestSongs.filter(song => song.category === currentCategory);
  }

  function formatTrackTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remaining}`;
  }

  function selectInterestSong(index, play = false) {
    const songs = visibleSongs();
    if (!songs.length) return;

    currentIndex = (index + songs.length) % songs.length;
    const song = songs[currentIndex];

    interestAudio.pause();
    interestAudio.removeAttribute("src");
    interestAudio.load();

    document.getElementById("interestTitle").textContent = song.title;
    document.getElementById("interestArtist").textContent = song.artist;
    document.getElementById("noteTitle").textContent = song.title;
    document.getElementById("personalNote").textContent = song.note;
    document.getElementById("interestCurrentTime").textContent = "0:00";
    document.getElementById("interestDuration").textContent = "0:00";
    interestProgress.value = 0;
    interestPlay.textContent = "▶";
    interestMessage.textContent = "";

    document.querySelectorAll(".song-row").forEach(row => {
      row.classList.toggle("current", Number(row.dataset.id) === song.id);
    });

    if (song.audioSource) {
      interestAudio.src = song.audioSource;
      interestAudio.load();
      if (play) playInterestSong();
    } else if (play) {
      interestMessage.textContent = "Add an audio file for this placeholder song.";
    }
  }

  async function playInterestSong() {
    const song = visibleSongs()[currentIndex];
    if (!song?.audioSource) {
      interestMessage.textContent = "This placeholder song has no audio file yet.";
      return;
    }

    try {
      if (!interestAudio.getAttribute("src")) {
        interestAudio.src = song.audioSource;
      }
      await interestAudio.play();
      interestMessage.textContent = "";
    } catch {
      interestMessage.textContent = "The audio file could not be played.";
    }
  }

  function renderInterestSongs() {
    const songs = visibleSongs();
    songList.innerHTML = "";

    if (!songs.length) {
      songList.textContent = "No songs in this category yet.";
      return;
    }

    songs.forEach((song, index) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "song-row";
      row.dataset.id = song.id;
      row.innerHTML = `
        <span class="song-art">♫</span>
        <div><strong>${song.title}</strong><span>${song.artist}</span></div>
        <span>▶</span>
      `;

      row.addEventListener("click", () => selectInterestSong(index, true));
      songList.appendChild(row);
    });

    selectInterestSong(0);
  }

  document.querySelectorAll(".mood-card").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".mood-card").forEach(card => card.classList.remove("active"));
      button.classList.add("active");
      currentCategory = button.dataset.category;
      renderInterestSongs();
    });
  });

  interestPlay.addEventListener("click", async () => {
    if (interestAudio.src && !interestAudio.paused) {
      interestAudio.pause();
    } else {
      await playInterestSong();
    }
  });

  document.getElementById("interestPrevious").addEventListener("click", () => {
    selectInterestSong(currentIndex - 1, true);
  });

  document.getElementById("interestNext").addEventListener("click", () => {
    selectInterestSong(currentIndex + 1, true);
  });

  interestAudio.addEventListener("play", () => {
    interestPlay.textContent = "Ⅱ";
  });

  interestAudio.addEventListener("pause", () => {
    interestPlay.textContent = "▶";
  });

  interestAudio.addEventListener("timeupdate", () => {
    document.getElementById("interestCurrentTime").textContent =
      formatTrackTime(interestAudio.currentTime);

    if (Number.isFinite(interestAudio.duration) && interestAudio.duration > 0) {
      interestProgress.value =
        (interestAudio.currentTime / interestAudio.duration) * 100;
    }
  });

  interestAudio.addEventListener("loadedmetadata", () => {
    document.getElementById("interestDuration").textContent =
      formatTrackTime(interestAudio.duration);
  });

  interestAudio.addEventListener("ended", () => {
    selectInterestSong(currentIndex + 1, true);
  });

  interestProgress.addEventListener("input", () => {
    if (Number.isFinite(interestAudio.duration) && interestAudio.duration > 0) {
      interestAudio.currentTime =
        (Number(interestProgress.value) / 100) * interestAudio.duration;
    }
  });

  document.getElementById("interestVolume").addEventListener("input", event => {
    interestAudio.volume = Number(event.target.value);
  });

  interestAudio.volume = 0.8;
  renderInterestSongs();
}
const extraMemories = [
  {
    id: 1,
    type: "photo",
    src: "Maroon.JPEG",
    thumbnail: "Maroon.JPEG",
    title: "Somewhere in the Green",
    caption: "Finding a little peace in the beauty of nature.",
    date: "",
    ratio: "4 / 5"
  },
  {
    id: 2,
    type: "photo",
    src: "Amongus.JPEG",
    thumbnail: "Amongus.JPEG",
    title: "Another Little Moment",
    caption: "Not your everyday experience! A little glimpse of an unforgettable activity and an experience worth looking back on.",
    date: "",
    ratio: "3 / 4"
  },
  {
    id: 3,
    type: "photo",
    src: "Snapshot.JPEG",
    thumbnail: "Snapshot.JPEG",
    title: "A Favourite Snapshot",
    caption: "A little pause in the middle of a busy day. Good surroundings, a peaceful moment and a memory worth keeping.",
    date: "",
    ratio: "1 / 1"
  },
  {
    id: 4,
    type: "video",
    src: "Umievid1.MP4",
    thumbnail: "thumbnail2.JPEG",
    title: "A Little Video",
    caption: "",
    date: "",
    ratio: "16 / 9"
  },
  {
    id: 5,
    type: "video",
    src: "Umievid2.MP4",
    thumbnail: "Thumbnail1.JPEG",
    title: "Another Memory",
    caption: "",
    date: "",
    ratio: "4 / 3"
  },
  {
    id: 6,
    type: "video",
    src: "Umievid3.MP4",
    thumbnail: "Thumbnail3.JPEG",
    title: "A Moment in Motion",
    caption: "",
    date: "",
    ratio: "1 / 1"
  }
];
(() => {
  const grid = document.getElementById("memoryMasonry");
  if (!grid) return;

  const filterButtons = [...document.querySelectorAll(".media-filter")];
  const viewMoreButton = document.getElementById("viewMoreMemories");
  const lightbox = document.getElementById("mediaLightbox");
  const photo = document.getElementById("lightboxPhoto");
  const video = document.getElementById("lightboxVideo");

  let currentFilter = "all";
  let currentIndex = 0;
  let lightboxItems = [];

  // There are only six items, so show them all and hide View More.
  const visibleCount = 6;

  function getFilteredItems() {
    return currentFilter === "all"
      ? extraMemories
      : extraMemories.filter(item => item.type === currentFilter);
  }

  function renderGallery() {
    const items = getFilteredItems().slice(0, visibleCount);
    grid.replaceChildren();

    items.forEach(item => {
      const tile = document.createElement("article");
      tile.className = "memory-tile";

      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory-tile-button";
      button.setAttribute("aria-label", `Open ${item.type}: ${item.title}`);

      const visual = document.createElement("div");
      visual.className = "memory-tile-visual";
      visual.style.setProperty("--tile-ratio", item.ratio || "4 / 3");

      const image = document.createElement("img");
      image.src = item.thumbnail || item.src;
      image.alt = item.title || "Gallery memory";
      image.loading = "lazy";
      image.onerror = () => {
        const fallback = document.createElement("span");
        fallback.className = "memory-tile-fallback";
        fallback.textContent = item.type === "video"
          ? "Add a video thumbnail"
          : "Check the photo path";
        image.replaceWith(fallback);
      };

      visual.appendChild(image);

      if (item.type === "video") {
        const playBadge = document.createElement("span");
        playBadge.className = "memory-video-badge";
        playBadge.textContent = "▶";
        playBadge.setAttribute("aria-hidden", "true");
        visual.appendChild(playBadge);
      }

      button.appendChild(visual);

      if (item.title || item.caption || item.date) {
        const caption = document.createElement("div");
        caption.className = "memory-tile-caption";

        if (item.title) {
          const title = document.createElement("strong");
          title.textContent = item.title;
          caption.appendChild(title);
        }

        const details = [item.caption, item.date].filter(Boolean).join(" · ");
        if (details) {
          const text = document.createElement("span");
          text.textContent = details;
          caption.appendChild(text);
        }

        button.appendChild(caption);
      }

      button.addEventListener("click", () => openLightbox(item));
      tile.appendChild(button);
      grid.appendChild(tile);
    });

    // With only six memories, there is nothing more to reveal.
    viewMoreButton.hidden = true;
  }

  function openLightbox(item) {
    lightboxItems = getFilteredItems();
    currentIndex = lightboxItems.findIndex(memory => memory.id === item.id);
    showLightboxItem(item);

    if (!lightbox.open) lightbox.showModal();
  }

  function showLightboxItem(item) {
    video.pause();
    video.removeAttribute("src");
    video.removeAttribute("poster");
    video.load();

    photo.hidden = true;
    video.hidden = true;

    document.getElementById("lightboxTitle").textContent = item.title || "";
    document.getElementById("lightboxCaption").textContent = item.caption || "";

    const date = document.getElementById("lightboxDate");
    date.textContent = item.date || "";
    date.hidden = !item.date;

    if (item.type === "video") {
      video.hidden = false;
      video.poster = item.thumbnail || "";
      video.src = item.src;
      video.onerror = () => {
        document.getElementById("lightboxCaption").textContent =
          "The video couldn't load. Check its file path and format.";
      };
      video.load();
    } else {
      photo.hidden = false;
      photo.alt = item.title || "Gallery photograph";
      photo.onerror = () => {
        photo.alt = "The photo couldn't load. Check its file path.";
      };
      photo.src = item.src;
    }
  }

  function moveLightbox(direction) {
    if (!lightboxItems.length) return;

    currentIndex =
      (currentIndex + direction + lightboxItems.length) % lightboxItems.length;

    showLightboxItem(lightboxItems[currentIndex]);
  }

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.mediaFilter;

      filterButtons.forEach(filter => {
        const selected = filter === button;
        filter.classList.toggle("active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });

      renderGallery();
    });
  });

  document.getElementById("mediaLightboxClose").addEventListener("click", () => {
    lightbox.close();
  });

  document.getElementById("mediaLightboxPrev").addEventListener("click", () => {
    moveLightbox(-1);
  });

  document.getElementById("mediaLightboxNext").addEventListener("click", () => {
    moveLightbox(1);
  });

  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener("close", () => {
    video.pause();
  });

  document.addEventListener("keydown", event => {
    if (!lightbox.open) return;
    if (event.key === "ArrowLeft") moveLightbox(-1);
    if (event.key === "ArrowRight") moveLightbox(1);
  });

  renderGallery();
})();
const contactForm = document.getElementById("contactForm");

if (contactForm) {
  contactForm.addEventListener("submit", event => {
    event.preventDefault();

    const recipient = "YOUR_EMAIL@example.com";
    const formData = new FormData(contactForm);
    const name = formData.get("name");
    const senderEmail = formData.get("email");
    const message = formData.get("message");

    const subject = encodeURIComponent(`Website message from ${name}`);
    const body = encodeURIComponent(
      `From: ${name}\nEmail: ${senderEmail}\n\n${message}`
    );

    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
  });
}
(() => {
 const loader = document.getElementById("pageLoader");

if (loader) {
  const startedAt = performance.now();

  window.addEventListener("load", () => {
    const elapsed = performance.now() - startedAt;
    const remaining = Math.max(0, 1000 - elapsed);

    setTimeout(() => {
      loader.classList.add("is-hidden");
      loader.setAttribute("aria-hidden", "true");
    }, remaining);
  });
}

  function showLoader() {
    loader.classList.remove("is-hidden");
    loader.removeAttribute("aria-hidden");
  }

  if (document.readyState === "complete") {
    hideLoader();
  } else {
    window.addEventListener("load", hideLoader, { once: true });
  }

  // Show the loader before navigating to another page on this site.
  document.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return;

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target === "_blank" ||
      link.hasAttribute("download")
    ) return;

    const destination = new URL(link.href, window.location.href);

    if (
      destination.origin !== window.location.origin ||
      destination.pathname === window.location.pathname ||
      link.hash
    ) return;

    showLoader();
  });

  // If the visitor returns with the browser's Back button, hide the loader.
  window.addEventListener("pageshow", () => {
    loader.classList.add("is-hidden");
    loader.setAttribute("aria-hidden", "true");
  });
})();