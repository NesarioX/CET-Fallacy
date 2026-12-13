"use strict";

const byId = id => document.getElementById(id);
const percent = value => (value * 100).toFixed(1) + "%";
const featureNames = {random: "随机基线", width: "视觉宽度", characters: "字符数", words: "词数"};
const letters = ["A", "B", "C", "D"];

function addBar(parent, label, value, reference = false) {
  const row = document.createElement("div");
  row.className = "bar-row";
  const name = document.createElement("span");
  name.textContent = label;
  const track = document.createElement("div");
  track.className = reference ? "track rank-track" : "track";
  track.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span");
  fill.className = "fill";
  fill.style.width = percent(value);
  track.append(fill);
  const reading = document.createElement("strong");
  reading.textContent = percent(value);
  row.append(name, track, reading);
  parent.append(row);
}

function renderRanks() {
  const metric = byId("feature").value;
  const choice = byId("session").value;
  const source = REPORT.sessions.find(row => row.session === choice) || REPORT;
  const ranks = byId("ranks");
  ranks.replaceChildren();
  ["最短", "次短", "次长", "最长"].forEach((label, i) => addBar(ranks, label, source.ranks[metric][i], true));
}

function width(value) {
  const normalized = value.normalize("NFKC").replace(/\s+/gu, " ").trim()
    .replace(/[‘’]/gu, "'").replace(/[“”]/gu, '"').replace(/[–—]/gu, "-");
  return Array.from(normalized).reduce((sum, c) => sum + (REPORT.font_advances[c] ?? REPORT.font_advances["?"]), 0);
}

const shortest = REPORT.ranks.width[0];
byId("hero-rate").textContent = percent(shortest);
byId("hero-fill").style.width = percent(shortest);
byId("total").textContent = REPORT.items;
byId("held-out").textContent = REPORT.test_items;
byId("model-hit").textContent = percent(REPORT.benchmark.width.accuracy);
byId("split").textContent = `训练 ${REPORT.train_items} 题，${REPORT.holdout_year} 年留出评测 ${REPORT.test_items} 题。`;
byId("uncertainty").textContent =
  `全样本视觉最短项命中率为 ${percent(shortest)}，按考次重采样的 95% 区间约为 ${REPORT.shortest_width_interval.map(percent).join("–")}。纳入考次数量有限，区间仅供探索。`;
byId("source").href = "https://github.com/0609x/CET46-Resources/tree/" + REPORT.source_revision;

for (const session of REPORT.sessions) {
  const option = new Option(`${session.session}（${session.items} 题）`, session.session);
  byId("session").add(option);
}
byId("feature").addEventListener("change", renderRanks);
byId("session").addEventListener("change", renderRanks);
renderRanks();

for (const [name, scores] of Object.entries(REPORT.benchmark)) {
  const row = byId("scores").insertRow();
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.textContent = featureNames[name];
  row.append(heading);
  for (const value of [percent(scores.accuracy), scores.log_loss.toFixed(3), scores.brier.toFixed(3)]) {
    row.insertCell().textContent = value;
  }
}

const form = byId("options");
const fields = letters.map(letter => form.elements.namedItem(letter));
function run() {
  const lengths = fields.map(input => width(input.value));
  const result = byId("prediction");
  result.replaceChildren();
  if (lengths.some(length => length === 0)) {
    result.textContent = "请输入四个非空选项。";
    return;
  }
  const mean = lengths.reduce((sum, item) => sum + item, 0) / lengths.length;
  const scores = lengths.map(length => REPORT.coefficients.width * (length - mean) / mean);
  const max = Math.max(...scores);
  const weights = scores.map(score => Math.exp(score - max));
  const total = weights.reduce((sum, item) => sum + item, 0);
  letters.forEach((letter, i) => addBar(result, letter, weights[i] / total));
}
form.addEventListener("submit", event => {
  event.preventDefault();
  run();
});
byId("example").addEventListener("click", () => {
  const example = ["It was closed.", "It reopened on Monday.", "It offered a course in basic photography.", "It moved to a larger building near the main station."];
  fields.forEach((input, i) => { input.value = example[i]; });
  run();
});
