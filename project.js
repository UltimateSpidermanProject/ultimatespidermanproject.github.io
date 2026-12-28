// The static links also follow GitHub's latest release without JavaScript.
// Prefer the new-install packages when a release also ships updater ZIPs.
async function updateDownloads() {
  const latest = document.getElementById("latest-release");
  if (!latest) return;
  try {
    const response = await fetch("https://api.github.com/repos/UltimateSpidermanProject/USMProject/releases/latest", {
      credentials: "omit", cache: "no-cache"
    });
    if (!response.ok) return;
    const release = await response.json();
    if (release.draft || release.prerelease || !Array.isArray(release.assets)) return;
    const files = new Set(release.assets
      .filter(asset => asset.state === "uploaded" && asset.size > 0)
      .map(asset => asset.name));
    for (const link of document.querySelectorAll("[data-package]")) {
      const base = "USMProject-" + link.dataset.package;
      const file = [base + "-Portable.zip", base + ".zip"].find(name => files.has(name));
      link.href = file ? latest.href + "/download/" + file : latest.href;
    }
    if (release.tag_name) latest.textContent = "Release " + release.tag_name;
  } catch {
    // GitHub may be unreachable or rate-limited. Keep the HTML links usable.
  }
}
updateDownloads();

const stage = document.querySelector(".compare");
const slider = stage.querySelector("input");
function moveDivider() {
  const value = slider.value;
  stage.style.setProperty("--split", value + "%");
  stage.dataset.end = value;
  slider.setAttribute("aria-valuetext", value + "% Original, " + (100 - value) + "% Remaster");
}
slider.addEventListener("input", moveDivider);
moveDivider();

const buttons = document.querySelectorAll("[data-scene]");
const links = document.querySelectorAll(".files a");
const caption = document.querySelector("#scene span");
let requested = null;

async function showScene(button) {
  requested = button;
  const { scene, caption: description } = button.dataset;
  const pair = ["original", "remaster"].map(edition => {
    const img = new Image();
    img.id = edition;
    img.src = "media/screenshots/" + scene + "-" + edition + ".jpg";
    img.alt = description + " in " + (edition === "original" ? "Original" : "Remaster");
    return img;
  });
  try {
    await Promise.all(pair.map(image => image.decode()));
  } catch {
    if (requested === button) caption.textContent = "Could not load both images. Select a scene to try again.";
    return;
  }
  if (requested !== button) return;
  pair.forEach((image, i) => {
    document.getElementById(image.id).replaceWith(image);
    links[i].href = image.src;
  });
  caption.textContent = description;
  buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
}

for (const button of buttons) {
  button.addEventListener("click", () => showScene(button));
}

// Keep the direct link for local previews, modified clicks and browsers without JS.
const trailer = document.querySelector(".film .direct");
const player = document.querySelector(".film template");
if (location.protocol !== "file:" && trailer && player?.content) {
  trailer.addEventListener("click", event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const frame = player.content.querySelector("iframe").cloneNode(true);
    event.preventDefault();
    trailer.replaceWith(frame);
    frame.focus();
  });
}
