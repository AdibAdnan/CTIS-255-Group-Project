/* ==========================================================================
   storage.js — localStorage persistence and JSON backup import/export
   ========================================================================== */

(function (global) {
  "use strict";

  var STORAGE_KEY = "pocket_budget_manager_v1";
  var MAX_IMPORT_BYTES = 5 * 1024 * 1024; // 5 MB

  function saveAppState(data) {
    try {
      var payload = JSON.stringify({
        transactions: data.transactions || [],
        budgets: data.budgets || {}
      });
      global.localStorage.setItem(STORAGE_KEY, payload);
      return true;
    } catch (err) {
      return false;
    }
  }

  function loadAppState() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        var seeded = global.PocketData.createSampleData();
        saveAppState(seeded);
        return seeded;
      }

      var parsed = JSON.parse(raw);
      var checked = global.PocketData.validateBackupPayload(parsed);
      if (checked.valid) {
        return checked.data;
      }
    } catch (err) {
      // Fall back to sample data if localStorage is corrupted or unavailable
    }

    var fallback = global.PocketData.createSampleData();
    saveAppState(fallback);
    return fallback;
  }

  function exportBackupJSON(data) {
    var payload = {
      app: "Pocket Student Budget Manager",
      version: 1,
      exportedAt: new Date().toISOString(),
      transactions: data.transactions,
      budgets: data.budgets
    };

    var jsonText = JSON.stringify(payload, null, 2);
    var blob = new Blob([jsonText], { type: "application/json" });
    var url = URL.createObjectURL(blob);

    var today = new Date().toISOString().slice(0, 10);
    var link = document.createElement("a");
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

      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ""));
          var checked = global.PocketData.validateBackupPayload(parsed);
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

  global.PocketStorage = {
    loadAppState: loadAppState,
    saveAppState: saveAppState,
    exportBackupJSON: exportBackupJSON,
    readAndValidateBackupFile: readAndValidateBackupFile
  };
})(window);
