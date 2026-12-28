(() => {
  const $ = (selector) => document.querySelector(selector);
  const dialog = $("#trainerDialog");
  const video = $("#trainerVideo");
  const gif = $("#trainerGif");
  const fallback = $("#trainerMediaFallback");
  if (!dialog || !video || !gif || !fallback) return;

  const mediaByExercise = [
    {
      match: /sentadilla|squat/i,
      folder: "squat",
      coach: "Entrenadora",
      motion: "Lleva la cadera hacia atrás y flexiona las rodillas con control."
    },
    {
      match: /flexi[oó]n|push.?up|lagartija/i,
      folder: "push-up",
      coach: "Entrenador",
      motion: "Mantén el tronco alineado y mueve los codos de forma controlada."
    }
  ];

  let currentVideoUrl = "";
  let currentGifUrl = "";
  let hasVideo = false;
  let hasGif = false;

  function resolveMedia(name) {
    return mediaByExercise.find(item => item.match.test(name || "")) || {
      folder: "coming-soon",
      coach: "Guía del ejercicio",
      motion: "Sigue las indicaciones y realiza el movimiento con control."
    };
  }

  function setFallback(message) {
    fallback.classList.remove("hidden");
    fallback.querySelector("strong").textContent = "Demostración en preparación";
    fallback.querySelector("p").textContent = message;
  }

  function setPauseLabel() {
    const button = $("#trainerPause");
    if (!button) return;
    button.textContent = video.paused ? "▶ Reproducir" : "Ⅱ Pausar";
  }

  function loadMedia(name, detail = "") {
    const media = resolveMedia(name);
    const base = `./assets/exercises/${media.folder}/`;
    currentVideoUrl = `${base}demonstration.mp4`;
    currentGifUrl = `${base}preview.gif`;
    hasVideo = false;
    hasGif = false;

    $("#trainerExerciseName").textContent = name || "Demostración";
    $("#trainerExerciseTip").textContent = detail || "Sigue el movimiento con calma y dentro de un rango cómodo.";
    $("#trainerMotionLabel").textContent = media.motion;
    $("#trainerCoachLabel").textContent = `Tipo de guía: ${media.coach}`;

    video.pause();
    video.removeAttribute("src");
    video.load();
    gif.removeAttribute("src");
    video.classList.add("hidden");
    gif.classList.add("hidden");
    setFallback("Añade los archivos MP4 y GIF de este ejercicio en la carpeta indicada en la guía del proyecto.");

    video.onloadeddata = () => {
      hasVideo = true;
      video.classList.remove("hidden");
      fallback.classList.add("hidden");
      video.play().catch(() => setPauseLabel());
      setPauseLabel();
    };
    video.onerror = () => {
      hasVideo = false;
      if (hasGif) {
        gif.classList.remove("hidden");
        fallback.classList.add("hidden");
      } else {
        setFallback("Todavía no se han agregado los archivos de demostración para este ejercicio.");
      }
      setPauseLabel();
    };
    gif.onload = () => {
      hasGif = true;
      if (!hasVideo) {
        gif.classList.remove("hidden");
        fallback.classList.add("hidden");
      }
    };
    gif.onerror = () => {
      hasGif = false;
      if (!hasVideo) setFallback("Todavía no se han agregado los archivos de demostración para este ejercicio.");
    };

    video.src = currentVideoUrl;
    gif.src = currentGifUrl;
    video.playbackRate = Number($("#trainerSpeed")?.value || 1);
    video.load();
  }

  function openDemo(name, detail) {
    loadMedia(name, detail);
    if (!dialog.open) dialog.showModal();
  }

  document.addEventListener("click", event => {
    const demo = event.target.closest("[data-demo-exercise]");
    if (demo) {
      event.preventDefault();
      openDemo(demo.dataset.demoExercise, demo.dataset.demoTip || "");
    }
  });

  $("#trainerClose")?.addEventListener("click", () => {
    video.pause();
    dialog.close();
  });
  $("#trainerPause")?.addEventListener("click", () => {
    if (hasVideo) {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    }
    setPauseLabel();
  });
  $("#trainerRestart")?.addEventListener("click", () => {
    if (hasVideo) {
      video.currentTime = 0;
      video.play().catch(() => {});
    }
    setPauseLabel();
  });
  $("#trainerSpeed")?.addEventListener("change", event => {
    video.playbackRate = Number(event.target.value) || 1;
  });
  video.addEventListener("play", setPauseLabel);
  video.addEventListener("pause", setPauseLabel);
  dialog.addEventListener("close", () => video.pause());
})();
