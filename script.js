(() => {
  const cover = document.getElementById("welcome-cover");
  const openButton = document.getElementById("open-invitation");
  const canvas = document.getElementById("bathymetry");
  const context = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const eventDate = new Date("2026-12-15T14:30:00+07:00");

  openButton.addEventListener("click", () => {
    cover.classList.add("is-opening");
    document.body.classList.remove("is-locked");
    window.setTimeout(() => {
      cover.hidden = true;
      document.getElementById("home").focus({ preventScroll: true });
    }, prefersReducedMotion ? 20 : 1200);
  });

  const countdownFields = {
    days: document.getElementById("count-days"),
    hours: document.getElementById("count-hours"),
    minutes: document.getElementById("count-minutes"),
    seconds: document.getElementById("count-seconds")
  };

  function updateCountdown() {
    const remaining = eventDate.getTime() - Date.now();
    if (remaining <= 0) {
      Object.values(countdownFields).forEach((field) => { field.textContent = "00"; });
      return;
    }

    const seconds = Math.floor(remaining / 1000);
    countdownFields.days.textContent = String(Math.floor(seconds / 86400)).padStart(3, "0");
    countdownFields.hours.textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
    countdownFields.minutes.textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    countdownFields.seconds.textContent = String(seconds % 60).padStart(2, "0");
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const eventTimeEl = document.getElementById("event-time");
  const eventLocationEl = document.getElementById("event-location");
  const eventMcEl = document.getElementById("event-mc");
  const thesisTitleEl = document.getElementById("thesis-title");
  const calendarBtn = document.getElementById("google-calendar-btn");
  const copyBtn = document.getElementById("copy-event-btn");
  const copyLabel = document.getElementById("copy-event-label");

  const thesisTitle = thesisTitleEl ? thesisTitleEl.textContent.trim() : "";
  const eventTimeText = eventTimeEl ? eventTimeEl.textContent.trim() : "Selasa, 15 Desember 2026 · 14.30 WIB";
  const eventLocationText = eventLocationEl ? eventLocationEl.textContent.trim() : "";
  const eventMcText = eventMcEl ? eventMcEl.textContent.trim() : "Surya Fahriza Rofi’i";

  if (calendarBtn) {
    const calendarParams = new URLSearchParams({
      action: "TEMPLATE",
      text: "Sempro Skripsi - Fahmi Raihan Anwar",
      dates: "20261215T143000/20261215T163000",
      ctz: "Asia/Jakarta",
      details: `Judul Penelitian: ${thesisTitle}\nDosen Pembimbing: Nurin Hidayati, S.T., M.Sc.\nPembawa Acara: ${eventMcText}`,
      location: eventLocationText
    });
    calendarBtn.href = `https://calendar.google.com/calendar/render?${calendarParams.toString()}`;
  }

  if (copyBtn && copyLabel) {
    let copyTimer = 0;
    const defaultLabel = copyLabel.textContent;
    const summaryText = [
      "Undangan Seminar Proposal Skripsi",
      "Peneliti: Fahmi Raihan Anwar (NIM 235080607111055)",
      "Dosen Pembimbing: Nurin Hidayati, S.T., M.Sc.",
      `Pembawa Acara: ${eventMcText}`,
      `Judul Penelitian: ${thesisTitle}`,
      "Periode Penelitian: November 2026 – Januari 2027",
      `Waktu Pelaksanaan: ${eventTimeText}`,
      `Lokasi Seminar: ${eventLocationText}`
    ].join("\n");

    copyBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(summaryText);
        } else {
          const helper = document.createElement("textarea");
          helper.value = summaryText;
          helper.setAttribute("readonly", "");
          helper.style.position = "fixed";
          helper.style.opacity = "0";
          document.body.appendChild(helper);
          helper.select();
          document.execCommand("copy");
          document.body.removeChild(helper);
        }
        copyBtn.classList.add("is-copied");
        copyLabel.textContent = "Detail Acara Tersalin ✓";
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyBtn.classList.remove("is-copied");
          copyLabel.textContent = defaultLabel;
        }, 2500);
      } catch {
        copyLabel.textContent = "Gagal menyalin";
      }
    });
  }

  const pointer = { x: 0.72, y: 0.56, targetX: 0.72, targetY: 0.56 };
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let animationFrame = 0;

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    drawContours();
  }

  function drawContours() {
    context.clearRect(0, 0, width, height);
    if (!width || !height) return;

    pointer.x += (pointer.targetX - pointer.x) * 0.055;
    pointer.y += (pointer.targetY - pointer.y) * 0.055;
    const focusX = pointer.x * width;
    const focusY = pointer.y * height;
    const spacing = Math.max(25, Math.min(42, width / 28));
    const rows = Math.ceil(height / spacing) + 2;
    const columns = Math.ceil(width / 8) + 1;

    for (let ring = 0; ring < 10; ring += 1) {
      for (let row = -1; row <= rows; row += 1) {
        context.beginPath();
        const base = row * spacing;
        for (let col = 0; col <= columns; col += 1) {
          const x = col * 8;
          const distance = Math.hypot(x - focusX, base - focusY);
          const ripple = Math.sin(distance / (spacing * 1.45) - ring * 0.36) *
            Math.exp(-distance / (spacing * 7)) * spacing * 1.15;
          const edge = Math.sin(x / (spacing * 2.8) + row * 0.42 + ring * 0.08) * spacing * 0.27;
          const y = base + edge + ripple;
          if (col === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle = `rgba(239, 240, 242, ${0.06 + (ring % 3) * 0.025})`;
        context.lineWidth = row % 5 === 0 ? 1.1 : 0.7;
        context.stroke();
      }
    }

    if (!prefersReducedMotion) animationFrame = window.requestAnimationFrame(drawContours);
  }

  function moveFocus(clientX, clientY) {
    const bounds = canvas.getBoundingClientRect();
    pointer.targetX = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
    pointer.targetY = Math.max(0, Math.min(1, (clientY - bounds.top) / bounds.height));
    if (prefersReducedMotion) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(drawContours);
    }
  }

  canvas.addEventListener("pointermove", (event) => moveFocus(event.clientX, event.clientY), { passive: true });
  canvas.addEventListener("pointerleave", () => {
    pointer.targetX = 0.72;
    pointer.targetY = 0.56;
  }, { passive: true });
  window.addEventListener("resize", resizeCanvas, { passive: true });
  resizeCanvas();

  const revealItems = document.querySelectorAll("[data-reveal]");
  if (revealItems.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-revealed"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
      );
      revealItems.forEach((item) => revealObserver.observe(item));
    }
  }

  const fluidCanvas = document.getElementById("cursor-splash");
  if (fluidCanvas && !prefersReducedMotion) {
    const fluidCtx = fluidCanvas.getContext("2d");
    const blobs = [];
    let fluidWidth = 0;
    let fluidHeight = 0;
    let fluidRatio = 1;
    let fluidRaf = 0;
    let lastX = null;
    let lastY = null;

    function resizeFluidCanvas() {
      fluidRatio = Math.min(window.devicePixelRatio || 1, 2);
      fluidWidth = window.innerWidth;
      fluidHeight = window.innerHeight;
      fluidCanvas.width = Math.round(fluidWidth * fluidRatio);
      fluidCanvas.height = Math.round(fluidHeight * fluidRatio);
      fluidCtx.setTransform(fluidRatio, 0, 0, fluidRatio, 0, 0);
    }

    function addFluidPoint(x, y, vx, vy) {
      const speed = Math.min(24, Math.hypot(vx, vy));

      blobs.push({
        x,
        y,
        vx: vx * 0.16 + (Math.random() - 0.5) * 0.35,
        vy: vy * 0.16 + (Math.random() - 0.5) * 0.35,
        radius: 7 + speed * 0.4,
        maxRadius: 22 + speed * 0.75,
        alpha: 0.08 + Math.min(0.06, speed * 0.0025)
      });

      if (blobs.length > 48) {
        blobs.shift();
      }

      if (!fluidRaf) {
        fluidRaf = window.requestAnimationFrame(renderFluid);
      }
    }

    function renderFluid() {
      fluidCtx.clearRect(0, 0, fluidWidth, fluidHeight);

      for (let i = blobs.length - 1; i >= 0; i -= 1) {
        const blob = blobs[i];
        blob.x += blob.vx;
        blob.y += blob.vy;
        blob.vx *= 0.92;
        blob.vy *= 0.92;
        blob.radius += (blob.maxRadius - blob.radius) * 0.1;
        blob.alpha *= 0.93;

        if (blob.alpha < 0.006) {
          blobs.splice(i, 1);
          continue;
        }

        const gradient = fluidCtx.createRadialGradient(
          blob.x,
          blob.y,
          0,
          blob.x,
          blob.y,
          blob.radius
        );
        gradient.addColorStop(0, `rgba(1, 22, 56, ${blob.alpha * 0.95})`);
        gradient.addColorStop(0.45, `rgba(13, 33, 161, ${blob.alpha * 0.75})`);
        gradient.addColorStop(0.8, `rgba(96, 165, 250, ${blob.alpha * 0.35})`);
        gradient.addColorStop(1, "rgba(147, 197, 253, 0)");

        fluidCtx.fillStyle = gradient;
        fluidCtx.beginPath();
        fluidCtx.arc(blob.x, blob.y, blob.radius, 0, Math.PI * 2);
        fluidCtx.fill();
      }

      if (blobs.length > 0) {
        fluidRaf = window.requestAnimationFrame(renderFluid);
      } else {
        fluidRaf = 0;
        lastX = null;
        lastY = null;
      }
    }

    window.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const x = event.clientX;
      const y = event.clientY;
      const vx = lastX === null ? 0 : x - lastX;
      const vy = lastY === null ? 0 : y - lastY;
      lastX = x;
      lastY = y;

      const dist = Math.hypot(vx, vy);
      if (dist < 2 && blobs.length > 0) return;

      const steps = Math.max(1, Math.min(4, Math.floor(dist / 16)));
      for (let s = 1; s <= steps; s += 1) {
        const t = s / steps;
        addFluidPoint(x - vx * (1 - t), y - vy * (1 - t), vx, vy);
      }
    }, { passive: true });

    window.addEventListener("resize", resizeFluidCanvas, { passive: true });
    resizeFluidCanvas();
  }

  const parallaxItems = document.querySelectorAll("[data-parallax]");
  if (parallaxItems.length > 0 && !prefersReducedMotion) {
    let parallaxRaf = 0;

    function updateParallax() {
      parallaxRaf = 0;
      const viewportMid = window.innerHeight * 0.5;
      parallaxItems.forEach((item) => {
        const speed = Number.parseFloat(item.dataset.parallax || "0");
        const container = item.closest("section") || item;
        const rect = container.getBoundingClientRect();
        const offset = (rect.top + rect.height * 0.5 - viewportMid) * speed;
        const clamped = Math.max(-90, Math.min(90, offset));

        if (item.classList.contains("closing-contour")) {
          item.style.transform = `translate3d(-50%, ${clamped.toFixed(1)}px, 0)`;
        } else if (item.classList.contains("intro-stamp")) {
          item.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0) rotate(10deg)`;
        } else {
          item.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
        }
      });
    }

    function scheduleParallax() {
      if (!parallaxRaf) {
        parallaxRaf = window.requestAnimationFrame(updateParallax);
      }
    }

    window.addEventListener("scroll", scheduleParallax, { passive: true });
    window.addEventListener("resize", scheduleParallax, { passive: true });
    updateParallax();
  }
})();
