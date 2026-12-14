/* ==========================================================================
   storage.js — localStorage persistence and JSON backup import/export
   ========================================================================== */

import * as PocketData from "./data.js";

let STORAGE_KEY = "pocket_budget_manager_v1";
let MAX_IMPORT_BYTES = 5 * 1024 * 1024; // 5 MB

function saveAppState(data) {
  try {
    let payload = JSON.stringify({
      transactions: data.transactions || [],
      budgets: data.budgets || {}
    });
    localStorage.setItem(STORAGE_KEY, payload);
    return true;
  } catch (err) {
    return false;
  }
}

function loadAppState() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      let seeded = PocketData.createSampleData();
      saveAppState(seeded);
      return seeded;
    }

    let parsed = JSON.parse(raw);
    let checked = PocketData.validateBackupPayload(parsed);
    if (checked.valid) {
      return checked.data;
    }
  } catch (err) {
    // Fall back to sample data if localStorage is corrupted or unavailable
  }

  let fallback = PocketData.createSampleData();
  saveAppState(fallback);
  return fallback;
}

function exportBackupJSON(data) {
  let payload = {
    app: "Pocket Student Budget Manager",
    version: 1,
    exportedAt: new Date().toISOString(),
    transactions: data.transactions,
    budgets: data.budgets
  };

  let jsonText = JSON.stringify(payload, null, 2);
  let blob = new Blob([jsonText], { type: "application/json" });
  let url = URL.createObjectURL(blob);

  let today = new Date().toISOString().slice(0, 10);
  let link = document.createElement("a");
  link.href = url;
  link.download = "pocket-backup-" + today + ".json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function readAndValidateBackupFile(file) {
  return new Promise(function (resolve) {
    if (!file) {
      resolve({ valid: false, error: "Please choose a JSON backup file." });
      return;
    }
    if (file.size > MAX_IMPORT_BYTES) {
      resolve({ valid: false, error: "File exceeds the 5 MB size limit." });
      return;
    }

    let reader = new FileReader();
    reader.onload = function () {
      try {
        let parsed = JSON.parse(String(reader.result || ""));
        let checked = PocketData.validateBackupPayload(parsed);
        if (!checked.valid) {
          resolve({ valid: false, error: checked.error });
          return;
        }
        resolve({ valid: true, data: checked.data });
      } catch (err) {
        resolve({ valid: false, error: "The selected file is not valid JSON." });
      }
    };
    reader.onerror = function () {
      resolve({ valid: false, error: "Could not read the selected file." });
    };
    reader.readAsText(file);
  });
}

export {
  loadAppState,
  saveAppState,
  exportBackupJSON,
  readAndValidateBackupFile
};
