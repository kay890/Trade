// script.js

// +------------------------------------------------------------------+
// Box 1: DOM Ready Event Listener
// Purpose: Ensures all DOM elements are loaded before initializing application functionality
// +------------------------------------------------------------------+
document.addEventListener("DOMContentLoaded", () => {
  // +------------------------------------------------------------------+
  // Box 2: Element Selection and Initialization
  // Purpose: Gathers required DOM elements for tab and pair management (chart elements moved to chart.js)
  // +------------------------------------------------------------------+
  const tabs = document.querySelectorAll(".tab");
  const pairContainers = document.querySelectorAll(".pair-container");

  // Get all buttons - including default button
  const defaultButton = document.getElementById("defaultButon");
  const buyButton = document.getElementById("buyButton");
  const sellButton = document.getElementById("sellButton");
  const contentButton = document.getElementById("contentButton");

  let activeTab = 5; // Default to 5min timeframe (tab 5) on load
  let currentActivePair = "v25"; // Default to v25 pair on load

  // +------------------------------------------------------------------+
  // Box 3: Content Button Label Mapping
  // Purpose: Defines display labels for content button based on active timeframe selection
  // +------------------------------------------------------------------+
  const labelMap = {
    1: "Bias", // 24hr
    2: "Higher",
    3: "Medium",
    4: "Momentum",
  };

  // +------------------------------------------------------------------+
  // Box 4: Enhanced View State Management
  // Purpose: Controls button visibility based on timeframe and integrates with system state
  // +------------------------------------------------------------------+
  function updateView() {
    const isEntryTab = activeTab === 5;

    // Check system state if available
    const systemReady = window.systemState
      ? window.systemState.getSystemReady()
      : false;
    const selectedDirection = window.systemState
      ? window.systemState.getDirection()
      : null;

    console.log(
      `Updating view - Tab: ${activeTab}, System Ready: ${systemReady}, Direction: ${selectedDirection}`
    );

    // Hide all buttons first
    if (defaultButton) defaultButton.hidden = true;
    if (buyButton) buyButton.hidden = true;
    if (sellButton) sellButton.hidden = true;
    if (contentButton) contentButton.hidden = true;

    if (!isEntryTab) {
      // Non-entry timeframes (1-4) - Show content button
      if (contentButton) {
        contentButton.hidden = false;
        // Update content label based on timeframe
        if (labelMap[activeTab]) {
          contentButton.querySelector(".content-label").textContent =
            labelMap[activeTab];
        }
      }
    } else {
      // Entry timeframe (5) - Show buttons based on direction
      if (!selectedDirection) {
        // Show default button when no direction
        if (defaultButton) defaultButton.hidden = false;
      } else if (selectedDirection === "long") {
        // Show buy button for long direction
        if (buyButton) buyButton.hidden = false;
      } else if (selectedDirection === "short") {
        // Show sell button for short direction
        if (sellButton) sellButton.hidden = false;
      }
    }

    // Disabled states are handled by system.js
  }

  // Make updateView global for system.js to call
  window.updateView = updateView;

  // +------------------------------------------------------------------+
  // Box 5: Tab Click Event Handling
  // Purpose: Manages tab selection events with active state toggling and iframe switching (via chart.js)
  // +------------------------------------------------------------------+
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active-tab"));
      tab.classList.add("active-tab");
      const tabNum = parseInt(tab.dataset.tab);
      activeTab = tabNum;

      // Trigger custom event for system.js
      document.dispatchEvent(
        new CustomEvent("timeframeChanged", {
          detail: { tabNum: tabNum },
        })
      );

      // Call chart.js function to handle iframe display
      if (window.showIframe) {
        window.showIframe(tabNum);
      }

      updateView();
    });
  });

  // +------------------------------------------------------------------+
  // Box 6: Pair Selection Event Handling
  // Purpose: Manages trading pair selection events and updates current active pair (switch iframe via chart.js)
  // +------------------------------------------------------------------+
  pairContainers.forEach((container) => {
    container.addEventListener("click", () => {
      // Remove active class from all pairs
      pairContainers.forEach((pair) => {
        pair.classList.remove("active-pair");
      });

      // Add active class to clicked pair
      container.classList.add("active-pair");

      // Extract pair name from the container
      const pairElement = container.querySelector(".pair");
      const selectedPairName = pairElement ? pairElement.textContent : "v25";

      // Update global active pair
      currentActivePair = selectedPairName;
      window.currentActivePair = selectedPairName; // Make global for system.js

      // Switch to the corresponding cached iframe for the current tab
      if (window.showIframe) {
        window.showIframe(activeTab);
      }

      console.log(`Selected pair: ${selectedPairName}`);
    });
  });

  // +------------------------------------------------------------------+
  // Box 7: Application Initialization
  // Purpose: Sets initial active tab and pair, and triggers first iframe display on page load (via chart.js)
  // +------------------------------------------------------------------+
  // Set first pair as active by default
  const firstPairContainer = pairContainers[0];
  if (firstPairContainer) {
    firstPairContainer.classList.add("active-pair");
  }

  // Set default tab to 5min (tab 5) and activate class
  tabs.forEach((t) => t.classList.remove("active-tab"));
  const defaultTab = document.querySelector('.tab[data-tab="5"]');
  if (defaultTab) {
    defaultTab.classList.add("active-tab");
  }

  // Make variables global for system.js access
  window.activeTab = activeTab;
  window.labelMap = labelMap;
  window.currentActivePair = currentActivePair;

  // Initialize with default tab (5min) and pair (v25) via chart.js
  if (window.showIframe) {
    window.showIframe(5); // Default to 5min tab (5)
  }

  console.log("Application initialized with default pair: v25, tab: 5min");

  // +------------------------------------------------------------------+
  // Box 8: Buy Button Event Handler
  // Purpose: Handles buy button click events with console logging for action tracking
  // +------------------------------------------------------------------+
  if (buyButton) {
    buyButton.addEventListener("click", () => {
      console.log(`Buy action triggered for pair: ${currentActivePair}`);
    });
  }

  // +------------------------------------------------------------------+
  // Box 9: Sell Button Event Handler
  // Purpose: Handles sell button click events with console logging for action tracking
  // +------------------------------------------------------------------+
  if (sellButton) {
    sellButton.addEventListener("click", () => {
      console.log(`Sell action triggered for pair: ${currentActivePair}`);
    });
  }

  // +------------------------------------------------------------------+
  // Box 10: Global Button Exposure
  // Purpose: Makes button elements available to system.js
  // +------------------------------------------------------------------+
  window.defaultButton = defaultButton;
  window.buyButton = buyButton;
  window.sellButton = sellButton;
  window.contentButton = contentButton;

  // Call updateView to set initial button state
  updateView();
});
