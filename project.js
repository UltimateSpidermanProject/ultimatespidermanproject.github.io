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

// A local file has no HTTP referrer for the YouTube player.
if (location.protocol === "file:") {
  const preview = document.createElement("a");
  preview.className = "direct";
  preview.href = document.querySelector(".film-title a").href;
  const still = new Image();
  still.src = "media/screenshots/workout.jpg";
  still.alt = "Watch the OpenUSM trailer on YouTube";
  preview.append(still);
  document.querySelector(".film iframe").replaceWith(preview);
}
