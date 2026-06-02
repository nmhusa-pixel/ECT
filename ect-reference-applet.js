const checklistItems = [
  {
    title: "Indication and urgency",
    body: "Confirm an evidence-supported indication and whether rapid response is clinically required."
  },
  {
    title: "Consent and legal status",
    body: "Document valid consent or jurisdiction-specific legal authority before treatment."
  },
  {
    title: "Psychiatric assessment",
    body: "Record baseline symptoms, prior ECT response, cognitive risk, and treatment goals."
  },
  {
    title: "Medical assessment",
    body: "Review comorbidity, dentition, fasting status, pregnancy considerations, and required investigations."
  },
  {
    title: "Medication plan",
    body: "Review drugs that alter seizure threshold, cognition, cardiovascular risk, or anesthetic safety."
  },
  {
    title: "Anesthetic review",
    body: "Confirm airway, induction, muscle relaxation, and resuscitation readiness."
  },
  {
    title: "Time out",
    body: "Check patient, consent, placement, pulse width, dose, anesthetic drugs, and monitoring."
  },
  {
    title: "Seizure monitoring",
    body: "Document motor and EEG seizure activity, quality, duration, and recovery."
  },
  {
    title: "Cognitive follow-up",
    body: "Monitor cognition and adverse effects across the course and adapt technique when needed."
  }
];

const placementData = {
  rul: {
    title: "Right unilateral",
    description:
      "Right unilateral placement, often using the D'Elia method, places one electrode over the right temporal region and the other near the vertex. It is commonly selected first when reducing cognitive adverse effects is a priority.",
    cognition: "Lower cognitive burden than bitemporal when dosed and monitored appropriately.",
    dose: "Usually 5-6x seizure threshold; at least 5x for 0.5 ms RUL in RANZCP guidance.",
    escalation:
      "If response remains inadequate after an adequate trial, consider dose increase or switch to bilateral placement.",
    summaryDose: "5-6x seizure threshold",
    summaryPlacement: "Right unilateral (RUL)",
    multiplier: [5, 6],
    note: "Calculated as 5-6x the entered seizure threshold."
  },
  bt: {
    title: "Bitemporal",
    description:
      "Both electrodes are placed in the temporal fossae. It may be chosen where a rapid response is needed or unilateral treatment has been ineffective.",
    cognition: "Highest retrograde amnesia risk among common placements; monitor cognition closely.",
    dose: "Often about 1.5x seizure threshold, with individual adjustment.",
    escalation:
      "If cognitive burden is excessive, consider frequency reduction or bifrontal placement where appropriate.",
    summaryDose: "about 1.5x threshold",
    summaryPlacement: "Bitemporal bilateral",
    multiplier: [1.5, 1.5],
    note: "Calculated as 1.5x the entered seizure threshold."
  },
  bf: {
    title: "Bifrontal",
    description:
      "Midpoint of each treatment electrode is placed above the outer canthus in a parasagittal plane. Accurate measurement matters to avoid missed seizures.",
    cognition: "May be considered when avoiding stimulation of both temporal lobes is desirable.",
    dose: "Required dose is less firmly established, but appears similar to bitemporal in Queensland guidance.",
    escalation:
      "Use measurement-based placement and review response, seizure quality, and cognitive effects each week.",
    summaryDose: "often similar to bilateral",
    summaryPlacement: "Bifrontal bilateral",
    multiplier: [1.5, 1.5],
    note: "Calculated using a bilateral-style 1.5x anchor; local protocol and device limits govern."
  }
};

const checklist = document.querySelector("#checklist");
const progressText = document.querySelector("#progress-text");
const progressBar = document.querySelector("#progress-bar");
const head = document.querySelector(".head");
const tabs = document.querySelectorAll(".tab");
const threshold = document.querySelector("#threshold");
const dosePlacement = document.querySelector("#dose-placement");
const installButton = document.querySelector("#install-button");
let deferredInstallPrompt;

function renderChecklist() {
  checklist.innerHTML = checklistItems
    .map(
      (item, index) => `
        <label class="check-item">
          <input type="checkbox" data-check="${index}" />
          <span>
            <strong>${item.title}</strong>
            <span>${item.body}</span>
          </span>
        </label>
      `
    )
    .join("");

  checklist.addEventListener("change", updateProgress);
  updateProgress();
}

function updateProgress() {
  const checked = checklist.querySelectorAll("input:checked").length;
  const total = checklistItems.length;
  progressText.textContent = `${checked} of ${total}`;
  progressBar.style.width = `${(checked / total) * 100}%`;
}

function setPlacement(key) {
  const data = placementData[key];
  head.dataset.placement = key;
  document.querySelector("#placement-title").textContent = data.title;
  document.querySelector("#placement-description").textContent = data.description;
  document.querySelector("#placement-cognition").textContent = data.cognition;
  document.querySelector("#placement-dose").textContent = data.dose;
  document.querySelector("#placement-escalation").textContent = data.escalation;
  document.querySelector("#summary-placement").textContent = data.summaryPlacement;
  document.querySelector("#summary-dose").textContent = data.summaryDose;
  dosePlacement.value = key;

  tabs.forEach((tab) => {
    const active = tab.dataset.placement === key;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  updateDose();
}

function formatDose(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function updateDose() {
  const value = Number(threshold.value);
  const data = placementData[dosePlacement.value];
  const [low, high] = data.multiplier;
  const result = document.querySelector("#dose-result");

  if (!Number.isFinite(value) || value <= 0) {
    result.textContent = "Enter threshold";
    document.querySelector("#dose-note").textContent = "Use the same unit as your device output.";
    return;
  }

  const lowDose = formatDose(value * low);
  const highDose = formatDose(value * high);
  result.textContent = low === high ? lowDose : `${lowDose}-${highDose}`;
  document.querySelector("#dose-note").textContent = data.note;
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => setPlacement(tab.dataset.placement));
});

dosePlacement.addEventListener("change", () => setPlacement(dosePlacement.value));
threshold.addEventListener("input", updateDose);

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    return;
  }

  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installButton.hidden = true;
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installButton.hidden = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js");
  });
}

renderChecklist();
setPlacement("rul");
