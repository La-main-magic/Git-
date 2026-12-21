// ORAL IB — Chronomètres synchronisés
// Durées : introduction 1:15, quatre axes 1:55 chacun, conclusion 1:05.
// Total : exactement 10 minutes.

const sections = [
  { title: "Introduction", duration: 75 },
  { title: "Axe 1", duration: 115 },
  { title: "Axe 2", duration: 115 },
  { title: "Axe 3", duration: 115 },
  { title: "Axe 4", duration: 115 },
  { title: "Conclusion", duration: 65 }
];

const TOTAL_DURATION = sections.reduce((sum, section) => sum + section.duration, 0);

const totalTimer = document.getElementById("totalTimer");
const sectionTimer = document.getElementById("sectionTimer");
const sectionTitle = document.getElementById("sectionTitle");
const sectionIndex = document.getElementById("sectionIndex");
const sectionLabel = document.getElementById("sectionLabel");
const sectionDuration = document.getElementById("sectionDuration");
const totalProgress = document.getElementById("totalProgress");
const sectionProgress = document.getElementById("sectionProgress");
const sectionCard = document.getElementById("sectionCard");
const startPauseButton = document.getElementById("startPause");
const nextButton = document.getElementById("nextSection");
const resetButton = document.getElementById("resetAll");
const statusText = document.getElementById("status");

let currentSection = 0;
let totalRemaining = TOTAL_DURATION;
let sectionRemaining = sections[0].duration;
let running = false;
let lastTick = null;
let intervalId = null;

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function playBeep() {
  // Petite alerte sonore à la fin d'une section (si le navigateur l'autorise).
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.frequency.value = 740;
    gain.gain.value = 0.12;
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.18);
    oscillator.onended = () => audio.close();
  } catch (error) {
    // Le chronomètre continue même si le son n'est pas disponible.
  }
}

function render() {
  const section = sections[currentSection];

  totalTimer.textContent = formatTime(totalRemaining);
  sectionTimer.textContent = formatTime(sectionRemaining);

  sectionTitle.textContent = section.title;
  sectionIndex.textContent = String(currentSection + 1).padStart(2, "0");
  sectionLabel.textContent = section.title;
  sectionDuration.textContent = formatTime(section.duration);

  totalProgress.style.width = `${(totalRemaining / TOTAL_DURATION) * 100}%`;
  sectionProgress.style.width = `${(sectionRemaining / section.duration) * 100}%`;

  startPauseButton.textContent = running
    ? "Ⅱ   Pause"
    : totalRemaining <= 0
      ? "Terminé"
      : totalRemaining === TOTAL_DURATION
        ? "▶   Démarrer"
        : "▶   Reprendre";

  startPauseButton.disabled = totalRemaining <= 0;
  nextButton.disabled = currentSection === sections.length - 1 && sectionRemaining <= 0;

  if (totalRemaining <= 0) {
    statusText.textContent = "ORAL TERMINÉ";
    sectionCard.classList.add("finished");
  } else if (running) {
    statusText.innerHTML = '<span class="running-dot"></span> CHRONOMÈTRES EN COURS';
    sectionCard.classList.remove("finished");
  } else {
    statusText.innerHTML = '<span class="running-dot"></span> EN PAUSE';
    sectionCard.classList.remove("finished");
  }
}

function stopClock() {
  running = false;
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
  render();
}

function moveToNextSection() {
  if (currentSection < sections.length - 1) {
    currentSection += 1;
    sectionRemaining = sections[currentSection].duration;
    playBeep();
    render();
  } else {
    totalRemaining = 0;
    sectionRemaining = 0;
    stopClock();
    playBeep();
  }
}

function tick() {
  const now = Date.now();
  const elapsed = (now - lastTick) / 1000;
  lastTick = now;

  totalRemaining = Math.max(0, totalRemaining - elapsed);
  sectionRemaining = Math.max(0, sectionRemaining - elapsed);

  if (totalRemaining <= 0) {
    totalRemaining = 0;
    sectionRemaining = 0;
    stopClock();
    playBeep();
    return;
  }

  if (sectionRemaining <= 0) {
    moveToNextSection();
    if (!running) return;
  }

  render();
}

function startOrPause() {
  if (totalRemaining <= 0) return;

  if (running) {
    stopClock();
    return;
  }

  running = true;
  lastTick = Date.now();
  intervalId = window.setInterval(tick, 100);
  render();
}

function goToNextSection() {
  if (totalRemaining <= 0) return;
  if (currentSection === sections.length - 1) return;

  // Le temps général continue ; seule la durée de la section est remplacée.
  currentSection += 1;
  sectionRemaining = sections[currentSection].duration;
  render();
}

function resetAll() {
  stopClock();
  currentSection = 0;
  totalRemaining = TOTAL_DURATION;
  sectionRemaining = sections[0].duration;
  render();
}

startPauseButton.addEventListener("click", startOrPause);
nextButton.addEventListener("click", goToNextSection);
resetButton.addEventListener("click", resetAll);

// Affichage initial.
render();
