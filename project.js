// The static links also follow GitHub's latest release without JavaScript.
// Prefer the new-install packages when a release also ships updater ZIPs.
const translate = (text, values = {}) => globalThis.USM_I18N?.t(text, values) ?? text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
let releaseTag;
function showReleaseLabel() {
  document.getElementById('latest-release').textContent = releaseTag
    ? translate('Release {version}', {version: releaseTag}) : translate('Latest release');
}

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
    releaseTag = release.tag_name;
    showReleaseLabel();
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
  slider.setAttribute("aria-valuetext", translate('{original}% Original, {remaster}% Remaster', {original: value, remaster: 100 - value}));
}
slider.addEventListener("input", moveDivider);
moveDivider();

const buttons = document.querySelectorAll("[data-scene]");
const links = document.querySelectorAll(".files a");
const caption = document.querySelector("#scene span");
let requested = null;
let shown = buttons[0];
let comparisonFailed = false;

function showSceneLabels() {
  const description = translate(shown.dataset.caption);
  caption.textContent = comparisonFailed ? translate('Could not load both images. Select a scene to try again.') : description;
  for (const edition of ['original', 'remaster']) {
    document.getElementById(edition).alt = translate('{scene} ({edition})', {scene: description, edition: edition === 'original' ? 'Original' : 'Remaster'});
  }
}

async function showScene(button) {
  requested = button;
  const { scene } = button.dataset;
  const pair = ["original", "remaster"].map(edition => {
    const img = new Image();
    img.id = edition;
    img.src = "media/screenshots/" + scene + "-" + edition + ".jpg";
    return img;
  });
  try {
    await Promise.all(pair.map(image => image.decode()));
  } catch {
    if (requested === button) {
      comparisonFailed = true;
      showSceneLabels();
    }
    return;
  }
  if (requested !== button) return;
  pair.forEach((image, i) => {
    document.getElementById(image.id).replaceWith(image);
    links[i].href = image.src;
  });
  shown = button;
  comparisonFailed = false;
  showSceneLabels();
  buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
}

for (const button of buttons) {
  button.addEventListener("click", () => showScene(button));
}

// Keep the direct link for local previews, modified clicks and browsers without JS.
const trailer = document.querySelector(".film .direct");
const player = document.querySelector(".film template");
const playerTitle = player?.content?.querySelector('iframe')?.title;
if (location.protocol !== "file:" && trailer && player?.content) {
  trailer.addEventListener("click", event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const frame = player.content.querySelector("iframe").cloneNode(true);
    event.preventDefault();
    trailer.replaceWith(frame);
    frame.focus();
  });
}

document.addEventListener('usm-languagechange', () => {
  showReleaseLabel();
  moveDivider();
  showSceneLabels();
  const playing = document.querySelector('.film iframe');
  if (playing && playerTitle) playing.title = translate(playerTitle);
});
