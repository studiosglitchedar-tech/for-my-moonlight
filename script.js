(() => {
  "use strict";

  const steps = [...document.querySelectorAll(".step")];
  const dots = [...document.querySelectorAll(".progress-dot")];
  const counter = document.getElementById("stepCounter");
  const stars = document.getElementById("stars");
  const replayButton = document.getElementById("replayButton");
  const liveDate = document.getElementById("liveDate");
  const beginButton = document.getElementById("beginButton");
  const beginButtonLabel = document.getElementById("beginButtonLabel");
  const countdownPanel = document.getElementById("countdownPanel");
  const newYearReveal = document.getElementById("newYearReveal");
  const backgroundMusic = document.getElementById("backgroundMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");
  let musicFadeTimer = null;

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

  musicToggle?.addEventListener("click", () => {
    if (backgroundMusic?.paused) startMusic();
    else stopMusic();
  });

  // Fixed India-time targets: 5 minutes before midnight, and New Year midnight.
  const beginTarget = new Date("2026-12-31T23:55:00+05:30").getTime();
  const newYearTarget = new Date("2027-01-01T00:00:00+05:30").getTime();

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

  function updateTimers() {
    const now = Date.now();
    const beginRemaining = beginTarget - now;

    if (beginButton && beginButtonLabel) {
      if (beginRemaining > 0) {
        beginButton.disabled = true;
        beginButtonLabel.textContent = `Opens in ${formatCountdown(beginRemaining)}`;
        beginButton.setAttribute("aria-label", `Let's begin in ${formatCountdown(beginRemaining)}`);
      } else {
        beginButton.disabled = false;
        beginButtonLabel.textContent = "Let's begin";
        beginButton.setAttribute("aria-label", "Let's begin");
        const lockIcon = beginButton.querySelector('[aria-hidden="true"]');
        if (lockIcon) lockIcon.textContent = "→";
      }
    }

    const remaining = newYearTarget - now;
    const newYearHasArrived = remaining <= 0;

    if (countdownPanel) countdownPanel.hidden = newYearHasArrived;
    if (newYearReveal) newYearReveal.hidden = !newYearHasArrived;

    if (!newYearHasArrived) {
      const totalSeconds = Math.floor(remaining / 1000);
      const values = {
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60
      };

      Object.entries(values).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = String(value).padStart(2, "0");
      });
    }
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
    if (counter) counter.textContent = `${String(currentStep + 1).padStart(2, "0")} / 04`;

    document.body.classList.toggle("day", currentStep === 3);
    if (currentStep === 3) updateTimers();
  }

  document.querySelectorAll(".next-button").forEach(button => {
    button.addEventListener("click", () => showStep(currentStep + 1));
  });

  replayButton?.addEventListener("click", () => showStep(0));

  document.addEventListener("keydown", event => {
    if (event.key === "ArrowRight" && currentStep === 0 && beginButton?.disabled) return;
    if (event.key === "ArrowRight" && currentStep < 3) showStep(currentStep + 1);
    if (event.key === "ArrowLeft" && currentStep > 0) showStep(currentStep - 1);
  });

  updateIndiaClock();
  updateTimers();
  window.setInterval(updateIndiaClock, 1000);
  window.setInterval(updateTimers, 1000);
})();
