(() => {
  "use strict";

  const steps = [...document.querySelectorAll(".step")];
  const dots = [...document.querySelectorAll(".progress-dot")];
  const counter = document.getElementById("stepCounter");
  const stars = document.getElementById("stars");
  const liveDate = document.getElementById("liveDate");
  const beginButton = document.getElementById("beginButton");
  const beginButtonLabel = document.getElementById("beginButtonLabel");
  const countdownPanel = document.getElementById("countdownPanel");
  const newYearReveal = document.getElementById("newYearReveal");
  const backgroundMusic = document.getElementById("backgroundMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");
  let musicFadeTimer = null;
  const dekhoNaAudio = document.getElementById("dekhoNaAudio");
  const dekhoNaInstrumental = document.getElementById("dekhoNaInstrumental");
  const lyricBefore = document.getElementById("lyricBefore");
  const lyricCurrent = document.getElementById("lyricCurrent");
  const lyricAfter = document.getElementById("lyricAfter");
  const songProgress = document.getElementById("songProgress");
  const songTime = document.getElementById("songTime");
  const songNote = document.getElementById("songNote");
  const specialMessage = document.getElementById("specialMessage");
  const songHeading = document.getElementById("songHeading");
  const songVisual = document.querySelector(".song-visual");
  let songAnimationFrame = 0;
  let instrumentalStarted = false;
  let titleFaded = false;
  let specialShown = false;

  function setMusicButton(isPlaying) {
    if (!musicToggle) return;
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute("aria-label", isPlaying ? "Turn music off" : "Turn music on");
    if (musicLabel) musicLabel.textContent = isPlaying ? "Music on" : "Music off";
  }

  function fadeMusicTo(target, pauseAfter = false) {
    if (!backgroundMusic) return;
    if (musicFadeTimer) window.clearInterval(musicFadeTimer);
    const startVolume = backgroundMusic.volume;
    const steps = 24;
    let step = 0;
    musicFadeTimer = window.setInterval(() => {
      step += 1;
      backgroundMusic.volume = Math.max(0, Math.min(1, startVolume + (target - startVolume) * (step / steps)));
      if (step >= steps) {
        window.clearInterval(musicFadeTimer);
        musicFadeTimer = null;
        if (pauseAfter) backgroundMusic.pause();
      }
    }, 65);
  }

  async function startMusic() {
    if (!backgroundMusic) return;
    try {
      backgroundMusic.volume = 0;
      await backgroundMusic.play();
      setMusicButton(true);
      fadeMusicTo(0.24);
    } catch (error) {
      setMusicButton(false);
      if (musicLabel) musicLabel.textContent = "Tap for music";
    }
  }

  function stopMusic() {
    if (!backgroundMusic) return;
    fadeMusicTo(0, true);
    setMusicButton(false);
  }

  const lyricCues = [
    [24, 27, "Kyun aise main takta hoon"],
    [27, 30, "Teri baatein kyun karta hoon"],
    [30, 33, "Main tum par kyun marta hoon"],
    [33, 36, "Tum khud hi dekho…"],
    [36, 39, "Mere haathon ki lakeeron mein"],
    [39, 42, "Tera kuchh apna hai"],
    [42, 45, "Main kisse kya kahunga"],
    [45, 48, "Tum aakar dekho…"],
    [48, 51, "Main dil ki baat apne"],
    [51, 54, "Tere dil se hi kahunga"],
    [54, 57, "Main kaayar chaahe jitna (Aa)"],
    [57, 60, "Par milkar hi kahunga"],
    [60, 63, "Main milkar hi kahunga"],
    [63, 66, "Tum sun lena (Aa…)"],
    [66, 69, "Kyun aise main takta hoon?"],
    [69, 72, "Teri baatein kyun karta hoon"],
    [72, 75, "Main tum par kyun marta hoon"],
    [75, 78, "Tum khud hi dekho…"],
    [78, 80, "Dekho na (Aa…)" ]
  ];

  function formatSongTime(seconds) {
    const safe = Math.max(0, Math.floor(seconds));
    return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
  }

  function updateLyrics() {
    if (!dekhoNaAudio || currentStep !== 4) return;
    const t = dekhoNaAudio.currentTime;

    // Strictly separate the title, lyric, and dedication layers.
    // Title is fully visible through 0:20, then fades linearly until 0:23.
    if (songHeading) {
      if (t < 20) {
        songHeading.hidden = false;
        songHeading.style.opacity = "1";
        songHeading.style.visibility = "visible";
      } else if (t < 23) {
        songHeading.hidden = false;
        songHeading.style.visibility = "visible";
        songHeading.style.opacity = String(1 - ((t - 20) / 3));
      } else {
        songHeading.hidden = true;
        songHeading.style.opacity = "0";
      }
    }

    const showLyrics = t >= 24 && t < 80;
    if (lyricStage) lyricStage.hidden = !showLyrics;
    const index = showLyrics ? lyricCues.findIndex(([start, end]) => t >= start && t < end) : -1;
    const current = index >= 0 ? lyricCues[index][2] : "";
    const previous = index > 0 ? lyricCues[index - 1][2] : "";
    const next = index >= 0 && index < lyricCues.length - 1 ? lyricCues[index + 1][2] : "";
    if (lyricCurrent) lyricCurrent.textContent = current;
    if (lyricBefore) lyricBefore.textContent = previous;
    if (lyricAfter) lyricAfter.textContent = next;

    // At 1:20 the final dedication replaces the lyric stage and fades in over 3 seconds.
    if (specialMessage && t >= 80 && !specialShown) {
      specialShown = true;
      if (lyricStage) lyricStage.hidden = true;
      specialMessage.hidden = false;
      specialMessage.classList.remove("special-visible");
      void specialMessage.offsetWidth;
      specialMessage.classList.add("special-visible");
    }
    if (songProgress) songProgress.style.width = `${Math.min(100, (t / 89) * 100)}%`;
    if (songTime) songTime.textContent = `${formatSongTime(Math.min(t, 89))} / 01:29`;

    // Fade from 1:24 to 1:29, then hard-stop at exactly 1:29.
    if (t >= 84 && t < 89) dekhoNaAudio.volume = Math.max(0, 1 - ((t - 84) / 5));
    if (t >= 89 && !instrumentalStarted) {
      instrumentalStarted = true;
      dekhoNaAudio.pause();
      dekhoNaAudio.currentTime = 89;
      dekhoNaAudio.volume = 0;
      if (lyricCurrent) lyricCurrent.textContent = "";
      if (lyricBefore) lyricBefore.textContent = "";
      if (lyricAfter) lyricAfter.textContent = "";
      if (specialMessage) {
        specialMessage.hidden = false;
        specialMessage.classList.add("special-visible");
      }
      if (lyricStage) lyricStage.hidden = true;
      if (songNote) songNote.textContent = "Stay a little longer beneath the stars. 🌙";
      if (dekhoNaInstrumental) {
        dekhoNaInstrumental.volume = 0;
        dekhoNaInstrumental.play().then(() => {
          const fadeStart = performance.now();
          const fadeIn = now => {
            const progress = Math.min(1, (now - fadeStart) / 3000);
            dekhoNaInstrumental.volume = 0.18 * progress;
            if (progress < 1) requestAnimationFrame(fadeIn);
          };
          requestAnimationFrame(fadeIn);
        }).catch(() => {});
      }
      return;
    }
    if (t < 84) dekhoNaAudio.volume = 1;
    songAnimationFrame = requestAnimationFrame(updateLyrics);
  }

  async function enterSongPage() {
    if (backgroundMusic) {
      if (musicFadeTimer) window.clearInterval(musicFadeTimer);
      backgroundMusic.pause();
      backgroundMusic.currentTime = 0;
    }
    setMusicButton(false);
    document.body.classList.remove("day");
    showStep(4);
    instrumentalStarted = false;
    titleFaded = false;
    specialShown = false;
    if (songHeading) { songHeading.hidden = false; songHeading.style.opacity = "1"; songHeading.style.visibility = "visible"; }
    if (lyricStage) lyricStage.hidden = true;
    songVisual?.classList.remove("title-fading");
    if (lyricCurrent) lyricCurrent.textContent = "";
    if (lyricBefore) lyricBefore.textContent = "";
    if (lyricAfter) lyricAfter.textContent = "";
    if (specialMessage) {
      specialMessage.hidden = true;
      specialMessage.classList.remove("special-visible");
    }
    if (dekhoNaInstrumental) { dekhoNaInstrumental.pause(); dekhoNaInstrumental.currentTime = 0; }
    if (dekhoNaAudio) {
      dekhoNaAudio.pause();
      dekhoNaAudio.currentTime = 0;
      dekhoNaAudio.volume = 1;
      try {
        await dekhoNaAudio.play();
        cancelAnimationFrame(songAnimationFrame);
        songAnimationFrame = requestAnimationFrame(updateLyrics);
      } catch (error) {
        if (songNote) songNote.textContent = "Tap the page to allow the song to play.";
      }
    }
  }

  document.getElementById("openSongButton")?.addEventListener("click", enterSongPage);

  musicToggle?.addEventListener("click", () => {
    if (backgroundMusic?.paused) startMusic();
    else stopMusic();
  });

  // Fixed India-time targets: 5 minutes before midnight, and New Year midnight.
  const beginTarget = 0;
  const newYearTarget = 0;

  let currentStep = 0;

  const indiaFormatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });

  function updateIndiaClock() {
    if (liveDate) {
      liveDate.textContent = indiaFormatter.format(new Date()).toUpperCase();
    }
  }

  function formatCountdown(milliseconds) {
    const total = Math.max(0, Math.floor(milliseconds / 1000));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    const clock = [hours, minutes, seconds].map(value => String(value).padStart(2, "0")).join(":");
    return days > 0 ? `${days}d ${clock}` : clock;
  }

  // Timer-free inspection preview: all other behaviour remains unchanged.
  function updateTimers() {
    if (beginButton) {
      beginButton.disabled = false;
      if (beginButtonLabel) beginButtonLabel.textContent = "Let's begin";
      beginButton.setAttribute("aria-label", "Let's begin");
      const lockIcon = beginButton.querySelector('[aria-hidden="true"]');
      if (lockIcon) lockIcon.textContent = "→";
    }
    if (countdownPanel) countdownPanel.hidden = true;
    if (newYearReveal) newYearReveal.hidden = false;
  }

  // Decorative stars.
  for (let i = 0; i < 125; i += 1) {
    const star = document.createElement("span");
    star.className = "star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 76}%`;
    star.style.opacity = String(0.25 + Math.random() * 0.7);
    star.style.setProperty("--duration", `${2 + Math.random() * 4}s`);
    star.style.animationDelay = `${Math.random() * 5}s`;
    const size = Math.random() > 0.88 ? 3 : 2;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    stars?.appendChild(star);
  }

  function showStep(index) {
    currentStep = Math.max(0, Math.min(index, steps.length - 1));

    steps.forEach((step, i) => {
      const active = i === currentStep;
      step.classList.toggle("active", active);
      step.setAttribute("aria-hidden", String(!active));
    });

    dots.forEach((dot, i) => dot.classList.toggle("current", i === currentStep));
    if (counter) counter.textContent = `${String(currentStep + 1).padStart(2, "0")} / 05`;

    document.body.classList.toggle("day", currentStep === 3);
    document.body.classList.toggle("song-mode", currentStep === 4);
    if (currentStep === 3) updateTimers();
    if (currentStep !== 4) {
      cancelAnimationFrame(songAnimationFrame);
      if (dekhoNaAudio && !dekhoNaAudio.paused) dekhoNaAudio.pause();
      if (dekhoNaInstrumental && !dekhoNaInstrumental.paused) dekhoNaInstrumental.pause();
    }
  }

  document.querySelectorAll(".next-button").forEach(button => {
    button.addEventListener("click", () => showStep(currentStep + 1));
  });


  document.addEventListener("keydown", event => {
    if (event.key === "ArrowRight" && currentStep === 0 && beginButton?.disabled) return;
    if (event.key === "ArrowRight" && currentStep < 4) showStep(currentStep + 1);
    if (event.key === "ArrowLeft" && currentStep > 0) showStep(currentStep - 1);
  });

  updateIndiaClock();
  updateTimers();
  window.setInterval(updateIndiaClock, 1000);
  window.setInterval(updateTimers, 1000);
})();
