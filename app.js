let currentFocusedCard = null;

// Load into editor on startup
document.addEventListener("DOMContentLoaded", () => {
  renderShortcutEditor();
});

// ===============================
// STARTUP OVERLAY → LOAD PHOTOS
// ===============================

document.getElementById("startupPhotoInput").addEventListener("change", (e) => {
  const files = [...e.target.files].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true }),
  );

  if (files.length > 0) {
    document.getElementById("startupOverlay").style.display = "none";

    // Save folder name for export
    window.__uploadedFolderName = extractFolderName(files);

    loadPhotos(files);
  }
});

// Extract folder name from uploaded files
function extractFolderName(files) {
  const f = files[0];

  if (f.webkitRelativePath) {
    const parts = f.webkitRelativePath.split("/");
    if (parts.length > 1) return parts[0];
  }

  return "photos";
}

// ===============================
// LOAD PHOTOS INTO GALLERY
// ===============================

function loadPhotos(files) {
  files.forEach((file) => {
    const src = URL.createObjectURL(file);
    addPhotoCard(src, file.name);
  });
}

function addPhotoCard(src, filename) {
  const gallery = document.getElementById("gallery");

  const card = document.createElement("div");
  card.className = "photo-card";
  card.addEventListener("click", () => focusCard(card));

  const img = document.createElement("img");
  img.src = src;

  const nameDisplay = document.createElement("div");
  nameDisplay.className = "display-name";
  nameDisplay.textContent = filename;
  nameDisplay.dataset.original = filename;

  const renameInput = document.createElement("input");
  renameInput.placeholder = "Rename…";
  renameInput.style.display = "none";

  renameInput.addEventListener("focus", () => focusCard(card));

  // --- CLEANED INPUT HANDLER (NO TEXT REPLACEMENT) ---
  renameInput.addEventListener("input", (e) => {
    setTimeout(() => {
      const text = e.target.value;

      if (currentFocusedCard === card) {
        document.getElementById("focusedRename").value = text;
      }

      card.title = text;

      if (text.trim() && text.trim() !== nameDisplay.dataset.original) {
        nameDisplay.classList.add("renamed");
      } else {
        nameDisplay.classList.remove("renamed");
      }
    }, 0);
  });

  card.dataset.originalName = filename;
  card.dataset.src = src;
  card.renameInput = renameInput;

  card.appendChild(img);
  card.appendChild(nameDisplay);
  card.appendChild(renameInput);
  gallery.appendChild(card);

  if (!currentFocusedCard) focusCard(card);
}

// ===============================
// FOCUS LOGIC (TOP PREVIEW)
// ===============================

function focusCard(card) {
  currentFocusedCard = card;

  document.getElementById("focusedImage").src = card.dataset.src;

  const focusedRename = document.getElementById("focusedRename");

  focusedRename.oninput = (e) => {
    setTimeout(() => {
      const text = e.target.value;

      card.renameInput.value = text;
      card.title = text;

      const nameDisplay = card.querySelector(".display-name");
      const original = nameDisplay.dataset.original;

      if (text.trim() && text.trim() !== original) {
        nameDisplay.classList.add("renamed");
      } else {
        nameDisplay.classList.remove("renamed");
      }
    }, 0);
  };

  focusedRename.value = card.renameInput.value;
}

// ===============================
// EXPORT LOGIC (FINALIZE NAMES)
// ===============================

function sanitizeFilename(name) {
  return name.replace(/[\/\\:\*\?"<>\|]/g, "");
}

async function exportRenamedZip() {
  const cards = [...document.querySelectorAll(".photo-card")];
  const zip = new JSZip();

  const used = {};

  for (const card of cards) {
    const original = card.dataset.originalName;
    const ext = original.substring(original.lastIndexOf("."));

    let renamed = card.renameInput.value.trim();

    // If blank → use original (minus extension)
    if (!renamed) {
      renamed = original.substring(0, original.lastIndexOf("."));
    }

    // Remove trailing periods
    renamed = renamed.replace(/\.+$/, "");

    // Remove illegal characters
    renamed = sanitizeFilename(renamed);

    // Enforce uniqueness AFTER sanitizing
    let base = renamed;
    let counter = 1;

    while (used[renamed]) {
      renamed = `${base}-${counter}`;
      counter++;
    }

    used[renamed] = true;

    const finalName = renamed + ext;

    const blob = await fetch(card.dataset.src).then((r) => r.blob());
    zip.file(finalName, blob);
  }

  const content = await zip.generateAsync({ type: "blob" });

  const zipName = "renamed photos.zip";

  const a = document.createElement("a");
  a.href = URL.createObjectURL(content);
  a.download = zipName;
  a.click();
}

document
  .getElementById("exportBtn")
  .addEventListener("click", exportRenamedZip);

// ===============================
// SHORTCUT EDITOR TAB
// ===============================

function renderShortcutEditor() {
  const editor = document.getElementById("shortcutEditor");
  editor.value = Object.entries(shortcuts)
    .map(([k, v]) => `${k}, ${v}`)
    .join("\n");
}

document.getElementById("applyShortcutsBtn").onclick = () => {
  const lines = document.getElementById("shortcutEditor").value.split("\n");
  const newShortcuts = {};
  lines.forEach((line) => {
    const [k, v] = line.split(",").map((s) => s?.trim());
    if (k && v) newShortcuts[k] = v;
  });
  shortcuts = newShortcuts;
};

document.getElementById("saveShortcutsBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(shortcuts, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "shortcuts.json";
  a.click();
};

document.getElementById("loadShortcutsBtn").onclick = () => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "application/json";
  input.onchange = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      shortcuts = JSON.parse(reader.result);
      renderShortcutEditor();
    };
    reader.readAsText(file);
  };
  input.click();
};

// ===============================
// TAB SWITCHING
// ===============================

document.querySelectorAll("#tabs button").forEach((btn) => {
  btn.onclick = () => {
    document
      .querySelectorAll("#tabs button")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    document
      .querySelectorAll(".tab")
      .forEach((t) => t.classList.remove("active"));
    document.getElementById(btn.dataset.tab + "Tab").classList.add("active");
  };
});

// ===============================
// TAB KEY PRESS
// ===============================

function moveFocus(direction) {
  const cards = [...document.querySelectorAll(".photo-card")];
  let index = cards.indexOf(currentFocusedCard);

  index = (index + direction + cards.length) % cards.length;

  focusCard(cards[index]);

  const big = document.getElementById("focusedRename");
  big.focus();
  big.setSelectionRange(big.value.length, big.value.length);
}

const focusedRename = document.getElementById("focusedRename");

focusedRename.addEventListener("keydown", (e) => {
  const illegal = /[\/\\:\*\?"<>\|]/;
  if (illegal.test(e.key)) {
    e.preventDefault();
    return;
  }

  if (e.key === "Tab" && !e.shiftKey) {
    e.preventDefault();
    moveFocus(+1);
    return;
  }

  if (e.key === "Tab" && e.shiftKey) {
    e.preventDefault();
    moveFocus(-1);
    return;
  }

  if (e.key === "Enter") {
    e.preventDefault();
    moveFocus(+1);
    return;
  }
});
