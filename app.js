// ===============================
// DEFAULT SHORTCUTS (hard-coded)
// ===============================

let shortcuts = {
  att: "attenuators",
  b1: "Beam 1",
  b2: "Beam 2",
  b3: "Beam 3",
  b4: "Beam 4",
  b5: "Beam 5",
  b6: "Beam 6",
  b7: "Beam 7",
  b8: "Beam 8",
  b9: "Beam 9",
  bw: "backwall",
  ch: "channel",
  cr: "cracking",
  dc6: "showing moderate cracking",
  dc7: "showing minor cracking",
  dc8: "showing inherent cracking",
  dcfe: "downstream channel facing east",
  dcfn: "downstream channel facing north",
  dcfs: "downstream channel facing south",
  dcfw: "downstream channel facing west",
  ds6: "showing moderate spalling",
  ds7: "showing minor spalling",
  dx: "Defect:",
  e: "east",
  eab: "east abutment",
  eb: "eastbound",
  ef: "efflorescence",
  ejas: "east joint and approach slab",
  es: "east side",
  ese: "east end",
  fe: "facing east",
  fn: "facing north",
  fs: "facing south",
  fw: "facing west",
  fte: "facing through east",
  ftn: "facing through north",
  fts: "facing through south",
  ftw: "facing through west",
  gx: "General:",
  hw: "headwall",
  j2: "Joint 2",
  j3: "Joint 3",
  j4: "Joint 4",
  j5: "Joint 5",
  lc: "longitudinal cracking",
  mse: "MSE wall",
  n: "north",
  nab: "north abutment",
  nb: "northbound",
  njas: "north joint and approach slab",
  ns: "north side",
  nse: "north end",
  ox: "Overview:",
  p10: "Pier 10",
  p2: "Pier 2",
  p3: "Pier 3",
  p4: "Pier 4",
  p5: "Pier 5",
  p6: "Pier 6",
  p7: "Pier 7",
  p8: "Pier 8",
  p9: "Pier 9",
  "pin-": "pin-and-hinge assemblies",
  re: "roadway alignment facing east",
  rn: "roadway alignment facing north",
  rs: "roadway alignment facing south",
  rw: "roadway alignment facing west",
  s: "south",
  s1: "Span A",
  s10: "Span J",
  s2: "Span B",
  s3: "Span C",
  s4: "Span D",
  s5: "Span E",
  s6: "Span F",
  s7: "Span G",
  s8: "Span H",
  s9: "Span I",
  sab: "south abutment",
  sb: "southbound",
  sjas: "south joint and approach slab",
  sp: "spalling",
  ss: "south side",
  sse: "south end",
  sw: "slopewall",
  tc: "transverse cracking",
  tj: "terminal joint",
  tx: "Typical:",
  typ: "typical",
  ucfe: "upstream channel facing east",
  ucfn: "upstream channel facing north",
  ucfs: "upstream channel facing south",
  ucfw: "upstream channel facing west",
  un: "underside",
  w: "west",
  wab: "west abutment",
  wb: "westbound",
  wjas: "west joint and approach slab",
  ws: "west side",
  wse: "west end",
  ww: "wingwall",
  "1&2": "1 and 2",
  "2&3": "2 and 3",
  "3&4": "3 and 4",
  "4&5": "4 and 5",
  "5&6": "5 and 6",
  "6&7": "6 and 7",
  "7&8": "7 and 8",
  "8&9": "8 and 9",
  "9&10": "9 and 10",
};

let currentFocusedCard = null;

// Load into editor on startup
document.addEventListener("DOMContentLoaded", () => {
  renderShortcutEditor();
});

// ===============================
// STARTUP OVERLAY → LOAD PHOTOS
// ===============================

document.getElementById("startupPhotoInput").addEventListener("change", e => {
  const files = [...e.target.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  if (files.length > 0) {
    document.getElementById("startupOverlay").style.display = "none";
    loadPhotos(files);
  }
});

// ===============================
// LOAD PHOTOS INTO GALLERY
// ===============================

function loadPhotos(files) {
  files.forEach(file => {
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

  // Store original filename for comparison later
  nameDisplay.dataset.original = filename;

  const renameInput = document.createElement("input");
  renameInput.placeholder = "Rename…";

  // HIDE the small rename input (still used for data, not UI)
  renameInput.style.display = "none";

  // Focus → update large preview
  renameInput.addEventListener("focus", () => focusCard(card));

  // Text replacement logic
  renameInput.addEventListener("input", e => {
    let text = e.target.value;
    if (text.endsWith(" ")) {
      const words = text.trim().split(" ");
      const lastWord = words[words.length - 1];
      const key = lastWord.toLowerCase();
      if (shortcuts[key]) {
        const phrase = shortcuts[key];
        const phraseIsProper = /^[A-Z]/.test(phrase);
        const userCapitalized = /^[A-Z]/.test(lastWord);
        let finalPhrase = phrase;
        if (!phraseIsProper && userCapitalized) {
          finalPhrase = phrase.charAt(0).toUpperCase() + phrase.slice(1);
        }
        words[words.length - 1] = finalPhrase;
        text = words.join(" ") + " ";
        e.target.value = text;
      }
    }

    // Sync to focusedRename if this card is focused
    if (currentFocusedCard === card) {
      document.getElementById("focusedRename").value = text;
    }

    // UPDATE TOOLTIP
    card.title = text;

    // TURN NAME RED IF RENAMED
    if (text.trim() && text.trim() !== nameDisplay.dataset.original) {
      nameDisplay.classList.add("renamed");
    } else {
      nameDisplay.classList.remove("renamed");
    }
  });

  // Store metadata
  card.dataset.originalName = filename;
  card.dataset.src = src;
  card.renameInput = renameInput;

  card.appendChild(img);
  card.appendChild(nameDisplay);
  card.appendChild(renameInput);
  gallery.appendChild(card);

  // First card becomes focused
  if (!currentFocusedCard) focusCard(card);
}

// ===============================
// FOCUS LOGIC (TOP PREVIEW)
// ===============================

function focusCard(card) {
  currentFocusedCard = card;

  document.getElementById("focusedImage").src = card.dataset.src;

  const focusedRename = document.getElementById("focusedRename");

  focusedRename.oninput = e => {
    let text = e.target.value;
    if (text.endsWith(" ")) {
      const words = text.trim().split(" ");
      const lastWord = words[words.length - 1];
      const key = lastWord.toLowerCase();
      if (shortcuts[key]) {
        const phrase = shortcuts[key];
        const phraseIsProper = /^[A-Z]/.test(phrase);
        const userCapitalized = /^[A-Z]/.test(lastWord);
        let finalPhrase = phrase;
        if (!phraseIsProper && userCapitalized) {
          finalPhrase = phrase.charAt(0).toUpperCase() + phrase.slice(1);
        }
        words[words.length - 1] = finalPhrase;
        text = words.join(" ") + " ";
        e.target.value = text;
      }
    }

    // --- SYNC TO HIDDEN SMALL INPUT ---
    card.renameInput.value = text;

    // --- UPDATE TOOLTIP ---
    card.title = text;

    // --- UPDATE RED FILENAME ---
    const nameDisplay = card.querySelector(".display-name");
    const original = nameDisplay.dataset.original;

    if (text.trim() && text.trim() !== original) {
      nameDisplay.classList.add("renamed");
    } else {
      nameDisplay.classList.remove("renamed");
    }
  };

  document.getElementById("focusedRename").value = card.renameInput.value;
}

// ===============================
// EXPORT LOGIC (FINALIZE NAMES)
// ===============================

function exportPhotos() {
  const cards = [...document.querySelectorAll(".photo-card")];

  // First pass: requested names
  let requestedNames = cards.map(card => {
    const original = card.dataset.originalName;
    const renameBox = card.renameInput.value.trim();
    return renameBox === "" ? original : renameBox;
  });

  // Second pass: enforce uniqueness
  const used = {};
  const finalNames = requestedNames.map(name => {
    let base = name;
    let counter = 1;

    while (used[name]) {
      name = `${base}-${counter}`;
      counter++;
    }

    used[name] = true;
    return name;
  });

  console.log("Final export names:", finalNames);

  // OPTIONAL: update displayed names after export
  cards.forEach((card, i) => {
    card.querySelector(".display-name").textContent = finalNames[i];
  });
}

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
  lines.forEach(line => {
    const [k, v] = line.split(",").map(s => s?.trim());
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
  input.onchange = e => {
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

document.querySelectorAll("#tabs button").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("#tabs button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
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

  // Keep cursor in the big rename box
  const big = document.getElementById("focusedRename");
  big.focus();
  big.setSelectionRange(big.value.length, big.value.length);
}

const focusedRename = document.getElementById("focusedRename");

focusedRename.addEventListener("keydown", e => {
  // Illegal filename characters
  const illegal = /[\/\\:\*\?"<>\|]/;
  if (illegal.test(e.key)) {
    e.preventDefault();
    return;
  }

  // Tab → next photo
  if (e.key === "Tab" && !e.shiftKey) {
    e.preventDefault();
    moveFocus(+1);
    return;
  }

  // Shift+Tab → previous photo
  if (e.key === "Tab" && e.shiftKey) {
    e.preventDefault();
    moveFocus(-1);
    return;
  }

  // Enter → next photo
  if (e.key === "Enter") {
    e.preventDefault();
    moveFocus(+1);
    return;
  }
});

// ===============================
// OUTPUT PHOTOS
// ===============================

async function exportRenamedZip() {
  const cards = [...document.querySelectorAll(".photo-card")];
  const zip = new JSZip();

  for (const card of cards) {
    const original = card.dataset.originalName;
    const renamed = card.renameInput.value.trim();

    // Only include renamed photos
    if (renamed && renamed !== original) {
      // Extract extension from original filename
      const ext = original.substring(original.lastIndexOf("."));
      const finalName = renamed + ext;

      const blob = await fetch(card.dataset.src).then(r => r.blob());
      zip.file(finalName, blob);
    }
  }

  const content = await zip.generateAsync({ type: "blob" });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(content);
  a.download = "renamed_photos.zip";
  a.click();
}

document.getElementById("exportBtn").addEventListener("click", exportRenamedZip);
