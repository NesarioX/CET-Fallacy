"use strict";
const element = id => document.getElementById(id);
const pct = n => (100 * n).toFixed(1) + "%";
const labels = {
  cet4_listening: "四级听力", cet6_listening: "六级听力",
  cet4_reading: "四级仔细阅读", cet6_reading: "六级仔细阅读",
  cet4_A: "四级短篇新闻", cet4_B: "四级长对话", cet4_C: "四级听力篇章",
  cet6_A: "六级长对话", cet6_B: "六级听力篇章", cet6_C: "六级讲话、报道、讲座"
};
for (const [id, name] of Object.entries(labels)) {
  element("group").add(new Option(name, id));
  if (!/reading|listening/.test(id)) continue;
  const stats = STUDY[id];
  const row = element("summary").insertRow();
  const cells = [name, stats.n, pct(stats.ranks[0]), stats.ci.map(pct).join(" – "),
    pct(stats.ranks[3]), stats.above + " / " + stats.sessions];
  for (const value of cells) row.insertCell().textContent = value;
}

let lastGroup;
function update() {
  const cut = parseInt(element("cut").value,10);
  element("gapHint").textContent = "如果第二短的选项宽 100，最短项宽 " + (100-cut) + " 或更少，就符合条件。";
  const id = element("group").value;
  const stats = STUDY[id];
  const [hits, count] = stats.gaps[parseInt(element("cut").value, 10)];
  element("covered").textContent = count + " / " + stats.n;
  element("coverage").textContent = pct(count / stats.n);
  element("hits").textContent = hits;
  element("rate").textContent = count ? pct(hits / count) : "—";
  element("dateTitle").textContent = labels[id] + " · 分考次表现";
  if (lastGroup === id) return;
  lastGroup = id;
  const timeline = element("timeline");
  timeline.replaceChildren();
  for (const [date, [n, rate]] of Object.entries(stats.by_date).reverse()) {
    const row = document.createElement("div");
    row.className = rate <= .25 ? "bar-row low" : "bar-row";
    const label = document.createElement("span");
    label.textContent = date + " · " + n + " 题";
    const track = document.createElement("div");
    track.className = "track rank-track";
    const fill = document.createElement("span");
    fill.className = "fill";
    fill.style.width = pct(rate);
    track.append(fill);
    const reading = document.createElement("strong");
    reading.textContent = pct(rate);
    row.append(label, track, reading);
    timeline.append(row);
  }
}
element("group").addEventListener("change", update);
element("cut").addEventListener("change", update);
update();
