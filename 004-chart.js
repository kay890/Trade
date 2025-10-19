// +------------------------------------------------------------------+
// Box 1: DOM Ready Event Listener for Charts
// Purpose: Ensures all DOM elements are loaded before initializing chart functionality
// +------------------------------------------------------------------+
document.addEventListener("DOMContentLoaded", () => {
  // +------------------------------------------------------------------+
  // Box 2: Chart Element Selection and Initialization
  // Purpose: Gathers iframe elements for chart management, nested by pair for caching
  // +------------------------------------------------------------------+
  const iframes = {
    v25: {
      1: document.getElementById("iframe-v25-1"),
      2: document.getElementById("iframe-v25-2"),
      3: document.getElementById("iframe-v25-3"),
      4: document.getElementById("iframe-v25-4"),
      5: document.getElementById("iframe-v25-5"),
    },
    V10: {
      1: document.getElementById("iframe-V10-1"),
      2: document.getElementById("iframe-V10-2"),
      3: document.getElementById("iframe-V10-3"),
      4: document.getElementById("iframe-V10-4"),
      5: document.getElementById("iframe-V10-5"),
    },
  };

  // +------------------------------------------------------------------+
  // Box 3: Trading Pair Configuration
  // Purpose: Defines all available trading pairs with their corresponding Deriv symbols
  // +------------------------------------------------------------------+
  const tradingPairs = {
    v25: "R_25", // VOTALITY 25
    V10: "R_10", // VOTALITY 10
  };

  // +------------------------------------------------------------------+
  // Box 4: Timeframe Interval Mapping
  // Purpose: Maps tab numbers to corresponding Deriv interval parameters for different timeframes
  // +------------------------------------------------------------------+
  const intervalMap = {
    1: "1440", // 24Hr (daily)
    2: "240", // 4Hr
    3: "60", // 1Hr
    4: "15", // 15Min
    5: "5", // 5Min
  };

  // +------------------------------------------------------------------+
  // Box 5: Deriv Chart Source Builder
  // Purpose: Constructs Deriv chart iframe source URLs with dynamic pair symbols and intervals
  // +------------------------------------------------------------------+
  function buildSrc(interval, pairName) {
    const symbol = tradingPairs[pairName] || tradingPairs["v25"];
    return `https://charts.deriv.com/`; // Placeholder URL as direct symbol/interval not supported
  }

  // +------------------------------------------------------------------+
  // Box 6: Iframe Error Handling Setup
  // Purpose: Attaches load and error event handlers to all iframe elements for monitoring and logging
  // +------------------------------------------------------------------+
  Object.keys(iframes).forEach((pair) => {
    Object.values(iframes[pair]).forEach((iframe) => {
      iframe.onload = () =>
        console.log(
          `Iframe ${iframe.id} loaded successfully for ${window.currentActivePair}`
        );
      iframe.onerror = () =>
        console.error(
          `Failed to load iframe ${iframe.id} for ${window.currentActivePair}. Check network or Deriv availability.`
        );
    });
  });

  // +------------------------------------------------------------------+
  // Box 7: Persistent Cache Management
  // Purpose: Manages iframe source persistence using IndexedDB to retain chart state across sessions
  // +------------------------------------------------------------------+
  const DB_NAME = "ChartCacheDB";
  const DB_VERSION = 1;
  const STORE_NAME = "chartStates";

  // Initialize IndexedDB
  function initDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      };

      request.onsuccess = (event) => {
        resolve(event.target.result);
      };

      request.onerror = (event) => {
        console.error("IndexedDB initialization failed:", event.target.error);
        reject(event.target.error);
      };
    });
  }

  // Save iframe source to IndexedDB
  function saveChartState(pair, tabNum, src) {
    initDB()
      .then((db) => {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const id = `${pair}_${tabNum}`;
        store.put({ id, src });
      })
      .catch((error) => {
        console.error(
          `Failed to save chart state for ${pair}_${tabNum}:`,
          error
        );
      });
  }

  // Load iframe source from IndexedDB
  function loadChartState(pair, tabNum) {
    return new Promise((resolve) => {
      initDB()
        .then((db) => {
          const transaction = db.transaction([STORE_NAME], "readonly");
          const store = transaction.objectStore(STORE_NAME);
          const id = `${pair}_${tabNum}`;
          const request = store.get(id);

          request.onsuccess = (event) => {
            resolve(event.target.result ? event.target.result.src : null);
          };

          request.onerror = () => {
            console.error(`Failed to load chart state for ${pair}_${tabNum}`);
            resolve(null);
          };
        })
        .catch(() => {
          resolve(null);
        });
    });
  }

  // +------------------------------------------------------------------+
  // Box 8: Iframe Display Management
  // Purpose: Handles iframe source loading and active frame switching with lazy loading and persistent caching
  // +------------------------------------------------------------------+
  function showIframe(tabNum) {
    const pair = window.currentActivePair || "v25";
    const iframe = iframes[pair][tabNum];

    // Remove active-frame from all iframes
    Object.keys(iframes).forEach((p) => {
      Object.values(iframes[p]).forEach((i) =>
        i.classList.remove("active-frame")
      );
    });

    // Add active-frame to the selected one
    iframe.classList.add("active-frame");

    // Load cached source or set new one
    loadChartState(pair, tabNum).then((cachedSrc) => {
      if (cachedSrc && iframe.src !== cachedSrc) {
        iframe.src = cachedSrc;
      } else if (!iframe.src) {
        const newSrc = buildSrc(intervalMap[tabNum], pair);
        iframe.src = newSrc;
        saveChartState(pair, tabNum, newSrc);
      }
    });

    console.log(`Showing cached iframe for pair: ${pair}, tab: ${tabNum}`);
  }

  // +------------------------------------------------------------------+
  // Box 9: Iframe Reload with Current Pair
  // Purpose: Updates all iframes for the selected pair to ensure cache consistency
  // +------------------------------------------------------------------+
  function reloadCurrentIframe() {
    const pair = window.currentActivePair || "v25";
    Object.keys(iframes[pair]).forEach((tabNum) => {
      const iframe = iframes[pair][tabNum];
      const newSrc = buildSrc(intervalMap[tabNum], pair);
      if (iframe.src !== newSrc) {
        iframe.src = newSrc;
        saveChartState(pair, tabNum, newSrc);
      }
    });
    showIframe(window.activeTab || 5);
    console.log(`Reloaded all iframes for pair: ${pair}`);
  }

  // +------------------------------------------------------------------+
  // Box 10: Chart Preload Function
  // Purpose: Preloads all iframes sequentially on page load for smooth tab switching
  // +------------------------------------------------------------------+
  function preloadAllIframes() {
    const allIframes = [];
    Object.keys(iframes).forEach((pair) => {
      Object.keys(iframes[pair]).forEach((tabNum) => {
        allIframes.push({ pair, tabNum: parseInt(tabNum) });
      });
    });

    let index = 0;
    function loadNext() {
      if (index >= allIframes.length) {
        console.log("All iframes preloaded successfully");
        return;
      }

      const item = allIframes[index];
      loadChartState(item.pair, item.tabNum).then((cachedSrc) => {
        const iframe = iframes[item.pair][item.tabNum];
        if (cachedSrc) {
          iframe.src = cachedSrc;
        } else {
          const newSrc = buildSrc(intervalMap[item.tabNum], item.pair);
          iframe.src = newSrc;
          saveChartState(item.pair, item.tabNum, newSrc);
        }
        console.log(
          `Preloaded iframe for pair: ${item.pair}, tab: ${item.tabNum}`
        );
        index++;
        setTimeout(loadNext, 500); // 500ms delay between loads
      });
    }

    loadNext();
  }

  // +------------------------------------------------------------------+
  // Box 11: Initial Chart Load
  // Purpose: Automatically loads v25 5min chart on platform load
  // +------------------------------------------------------------------+
  showIframe(5);

  // Preload all charts on load
  preloadAllIframes();

  // +------------------------------------------------------------------+
  // Box 12: Global Exposure for Chart Functions
  // Purpose: Makes chart functions available to script.js
  // +------------------------------------------------------------------+
  window.showIframe = showIframe;
  window.reloadCurrentIframe = reloadCurrentIframe;
});
