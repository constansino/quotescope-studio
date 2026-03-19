const presets = {
  audit: {
    name: "Offer Audit Sprint",
    base: 650,
    deposit: [70, 30],
    pitch: "A fast diagnostic sprint that isolates the revenue bottleneck and replaces vague next steps with a cleaner paid path.",
    bullets: [
      "1 audit memo with the highest-friction leak",
      "1 rewritten offer or handoff path",
      "1 paid-next-step recommendation",
    ],
  },
  landing: {
    name: "Landing Page Sprint",
    base: 1800,
    deposit: [50, 30, 20],
    pitch: "A conversion-first page sprint built to tighten the promise, reduce hesitation, and move more leads into a clearer action.",
    bullets: [
      "1 homepage or landing page overhaul",
      "1 structure and CTA pass",
      "1 messaging and handoff review",
    ],
  },
  funnel: {
    name: "Lifecycle Email Sprint",
    base: 2200,
    deposit: [50, 30, 20],
    pitch: "A short email system sprint that replaces quiet drop-off with clearer reactivation, nurture, or close language.",
    bullets: [
      "1 lifecycle sequence map",
      "3 to 5 email assets",
      "handoff notes for future testing",
    ],
  },
  cro: {
    name: "CRO Revenue Pass",
    base: 2600,
    deposit: [55, 25, 20],
    pitch: "A revenue-focused optimization sprint for teams that already have traffic but need stronger conversion logic before buying more attention.",
    bullets: [
      "friction audit and priority stack",
      "test-ready page or flow recommendations",
      "copy, CTA, and trust layer refinements",
    ],
  },
  advisory: {
    name: "Async Advisory Week",
    base: 1200,
    deposit: [100],
    pitch: "A compact advisory engagement for founders and operators who need a clear outside brain before the work turns into another loose sprint.",
    bullets: [
      "1 week of async decision support",
      "Loom or written recommendations",
      "priority routing on offer and funnel choices",
    ],
  },
};

const clientMultipliers = {
  solo: 0.88,
  startup: 1,
  agency: 1.16,
  saas: 1.28,
};

const clientLabels = {
  solo: "solo operator",
  startup: "startup team",
  agency: "agency partner",
  saas: "SaaS team",
};

const urgencyMultipliers = {
  steady: 1,
  fast: 1.15,
  rush: 1.32,
};

const urgencyLabels = {
  steady: "flexible timeline",
  fast: "fast turnaround",
  rush: "rush delivery",
};

const complexityMultipliers = {
  standard: 1,
  high: 1.2,
  intense: 1.38,
};

const complexityLabels = {
  standard: "standard complexity",
  high: "high complexity",
  intense: "intense scope pressure",
};

const addonMap = {
  analytics: { label: "analytics setup", fee: 180 },
  copy: { label: "strategic copy pass", fee: 240 },
  handoff: { label: "Loom handoff pack", fee: 160 },
  training: { label: "team training call", fee: 280 },
};

const form = document.getElementById("quoteForm");
const presetSelect = document.getElementById("preset");
const presetGrid = document.getElementById("presetGrid");
const marginInput = document.getElementById("margin");
const marginValue = document.getElementById("marginValue");
const surpriseButton = document.getElementById("surpriseButton");

const anchorPrice = document.getElementById("anchorPrice");
const floorPrice = document.getElementById("floorPrice");
const depositNow = document.getElementById("depositNow");
const splitRow = document.getElementById("splitRow");
const reasonList = document.getElementById("reasonList");
const proposalTitle = document.getElementById("proposalTitle");
const proposalText = document.getElementById("proposalText");
const paymentText = document.getElementById("paymentText");

const heroAnchor = document.getElementById("heroAnchor");
const heroDeposit = document.getElementById("heroDeposit");

const copyProposalButton = document.getElementById("copyProposalButton");
const copyPaymentButton = document.getElementById("copyPaymentButton");
const copyWalletButton = document.getElementById("copyWalletButton");
const walletAddress = document.getElementById("walletAddress");

function usd(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function roundTo50(value) {
  return Math.round(value / 50) * 50;
}

function getSelectedAddons() {
  return [...form.querySelectorAll('input[type="checkbox"]:checked')].map((input) => addonMap[input.value]);
}

function currentState() {
  return {
    presetKey: presetSelect.value,
    clientType: document.getElementById("clientType").value,
    urgency: document.getElementById("urgency").value,
    complexity: document.getElementById("complexity").value,
    revisions: Number(document.getElementById("revisions").value),
    margin: Number(marginInput.value),
    context: document.getElementById("context").value.trim(),
    addons: getSelectedAddons(),
  };
}

function buildQuote(state) {
  const preset = presets[state.presetKey];
  const revisionLift = 1 + Math.max(0, state.revisions - 1) * 0.045;
  const addonFee = state.addons.reduce((sum, addon) => sum + addon.fee, 0);
  const anchorRaw =
    preset.base *
      clientMultipliers[state.clientType] *
      urgencyMultipliers[state.urgency] *
      complexityMultipliers[state.complexity] *
      revisionLift +
    addonFee;

  const anchor = roundTo50(anchorRaw);
  const floor = roundTo50(anchor * (1 - Math.min(0.21, state.margin / 180)));
  const split = preset.deposit;
  const chunks = split.map((part, index) => {
    if (index === split.length - 1) {
      const used = split.slice(0, -1).reduce((sum, n) => sum + n, 0);
      return 100 - used;
    }
    return part;
  });

  const paymentChunks = chunks.map((part, index) => ({
    label: index === 0 ? "Deposit" : index === chunks.length - 1 ? "Final" : `Milestone ${index}`,
    percent: part,
    amount: roundTo50((anchor * part) / 100),
  }));

  const reasons = [
    `${preset.name} starts from a ${usd(preset.base)} base sprint, then lifts for ${clientLabels[state.clientType]}.`,
    `${complexityLabels[state.complexity]} plus ${urgencyLabels[state.urgency]} pushes the anchor toward ${usd(anchor)}.`,
    `${state.revisions} revision round${state.revisions > 1 ? "s" : ""} keeps the quote bounded instead of loose.`,
  ];

  if (state.addons.length) {
    reasons.push(`Add-ons included: ${state.addons.map((addon) => addon.label).join(", ")}.`);
  }

  const scopeBullets = [...preset.bullets];
  state.addons.forEach((addon) => scopeBullets.push(addon.label));

  const title = `${preset.name} for a ${clientLabels[state.clientType]}`;
  const contextLine = state.context
    ? `Current pressure noted: ${state.context}.`
    : "Current pressure noted: tighten the next step so pricing feels deliberate before execution starts.";

  const proposal = [
    `${title}`,
    ``,
    `Recommended anchor: ${usd(anchor)}`,
    `Suggested floor: ${usd(floor)}`,
    `Payment split: ${paymentChunks.map((chunk) => `${chunk.percent}%`).join(" / ")}`,
    ``,
    `${preset.pitch}`,
    `${contextLine}`,
    ``,
    `Scope includes:`,
    ...scopeBullets.map((bullet) => `- ${bullet}`),
    ``,
    `This quote is priced for ${urgencyLabels[state.urgency]}, ${complexityLabels[state.complexity]}, and a ${state.margin}% target margin.`,
  ].join("\n");

  const payment = [
    `Preferred settlement: USDT or ETH to 0xB3e9568A9cbB624403743340358c85CCce130893`,
    ``,
    ...paymentChunks.map((chunk) => `${chunk.label}: ${chunk.percent}% (${usd(chunk.amount)})`),
    ``,
    `Anchor total: ${usd(anchor)}`,
    `Please send the deposit first so the sprint slot is locked before delivery starts.`,
  ].join("\n");

  return { preset, anchor, floor, paymentChunks, reasons, proposal, payment, title };
}

function renderPresetCards(activeKey) {
  presetGrid.innerHTML = "";
  Object.entries(presets).forEach(([key, preset]) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `preset-card${key === activeKey ? " is-active" : ""}`;
    card.dataset.presetKey = key;
    card.innerHTML = `
      <p class="eyebrow">Preset</p>
      <h3>${preset.name}</h3>
      <strong>${usd(preset.base)}</strong>
      <p>${preset.pitch}</p>
    `;
    card.addEventListener("click", () => {
      presetSelect.value = key;
      update();
    });
    presetGrid.appendChild(card);
  });
}

function update() {
  const state = currentState();
  const result = buildQuote(state);

  marginValue.textContent = `${state.margin}%`;
  anchorPrice.textContent = usd(result.anchor);
  floorPrice.textContent = usd(result.floor);
  depositNow.textContent = usd(result.paymentChunks[0].amount);
  heroAnchor.textContent = usd(result.anchor);
  heroDeposit.textContent = result.paymentChunks.map((chunk) => chunk.percent).join(" / ");

  splitRow.innerHTML = "";
  result.paymentChunks.forEach((chunk) => {
    const chip = document.createElement("div");
    chip.className = "split-chip";
    chip.innerHTML = `<span>${chunk.label}</span><strong>${chunk.percent}%</strong><small>${usd(chunk.amount)}</small>`;
    splitRow.appendChild(chip);
  });

  reasonList.innerHTML = "";
  result.reasons.forEach((reason) => {
    const li = document.createElement("li");
    li.textContent = reason;
    reasonList.appendChild(li);
  });

  proposalTitle.textContent = result.title;
  proposalText.textContent = result.proposal;
  paymentText.textContent = result.payment;

  renderPresetCards(state.presetKey);
}

function fillPresetOptions() {
  Object.entries(presets).forEach(([key, preset]) => {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = preset.name;
    presetSelect.appendChild(option);
  });
}

function randomChoice(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function loadSample() {
  const presetKeys = Object.keys(presets);
  presetSelect.value = randomChoice(presetKeys);
  document.getElementById("clientType").value = randomChoice(Object.keys(clientMultipliers));
  document.getElementById("urgency").value = randomChoice(Object.keys(urgencyMultipliers));
  document.getElementById("complexity").value = randomChoice(Object.keys(complexityMultipliers));
  document.getElementById("revisions").value = randomChoice(["1", "2", "3", "4"]);
  marginInput.value = String(22 + Math.floor(Math.random() * 22));
  document.getElementById("context").value = randomChoice([
    "Lead flow is decent, but the offer still feels too vague for a quick yes.",
    "The buyer needs a tighter argument for why the sprint beats a slower in-house rewrite.",
    "We need the quote to feel clean enough for a warm intro without a long sales memo.",
  ]);

  const checkboxes = [...form.querySelectorAll('input[type="checkbox"]')];
  checkboxes.forEach((checkbox) => {
    checkbox.checked = Math.random() > 0.55;
  });

  update();
}

async function copyText(button, text, doneLabel) {
  const original = button.textContent;
  await navigator.clipboard.writeText(text);
  button.textContent = doneLabel;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1400);
}

fillPresetOptions();
presetSelect.value = "landing";

form.addEventListener("input", update);
form.addEventListener("change", update);

surpriseButton.addEventListener("click", loadSample);
copyProposalButton.addEventListener("click", () => copyText(copyProposalButton, proposalText.textContent, "Copied"));
copyPaymentButton.addEventListener("click", () => copyText(copyPaymentButton, paymentText.textContent, "Copied"));
copyWalletButton.addEventListener("click", () => copyText(copyWalletButton, walletAddress.textContent, "Copied"));

update();
