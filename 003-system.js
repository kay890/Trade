// 003-system.js

// +------------------------------------------------------------------+
// Box 1: System Module Initialization
// Purpose: Manages system tab selection states and integrates with main script's button logic
// +------------------------------------------------------------------+
document.addEventListener("DOMContentLoaded", () => {
  // +------------------------------------------------------------------+
  // Box 2: Wait for Main Script
  // Purpose: Ensures main script has loaded before system initialization
  // +------------------------------------------------------------------+
  function waitForMainScript() {
    // Wait until main script has exposed the necessary globals
    return new Promise((resolve) => {
      const checkInterval = setInterval(() => {
        if (
          window.defaultButton &&
          window.buyButton &&
          window.sellButton &&
          window.contentButton &&
          window.updateView
        ) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 50);

      // Timeout after 2 seconds
      setTimeout(() => {
        clearInterval(checkInterval);
        console.warn(
          "System.js: Main script timeout - continuing with available elements"
        );
        resolve();
      }, 2000);
    });
  }

  // +------------------------------------------------------------------+
  // Box 3: Element Selection and State Variables
  // Purpose: Gathers system elements and initializes direction selection state
  // +------------------------------------------------------------------+
  async function initializeSystemElements() {
    await waitForMainScript();

    // System direction elements
    const directionLong = document.querySelector(".system-direction-long");
    const directionShort = document.querySelector(".system-direction-short");

    // Get buttons from global scope
    const defaultButton = window.defaultButton;
    const buyButton = window.buyButton;
    const sellButton = window.sellButton;
    const contentButton = window.contentButton;

    // State management
    let selectedDirection = null; // 'long' or 'short'

    // +------------------------------------------------------------------+
    // Box 4: Visual State Management
    // Purpose: Handles active/inactive visual states for selected direction
    // +------------------------------------------------------------------+
    function updateComponentState(component, isActive) {
      if (!component) return;
      if (isActive) {
        component.classList.add("active-selection");
      } else {
        component.classList.remove("active-selection");
      }
    }

    // +------------------------------------------------------------------+
    // Box 5: Direction Readiness Check
    // Purpose: Updates button states based on direction selection
    // +------------------------------------------------------------------+
    function checkDirectionReadiness() {
      // Enable buttons based on direction
      if (buyButton) {
        buyButton.disabled = selectedDirection !== "long";
      }
      if (sellButton) {
        sellButton.disabled = selectedDirection !== "short";
      }
      if (contentButton) {
        contentButton.disabled = !selectedDirection;
      }

      // Trigger view update in main script to handle visibility
      if (window.updateView) {
        window.updateView();
      }

      console.log(`Direction selected: ${selectedDirection || "none"}`);
    }

    // +------------------------------------------------------------------+
    // Box 6: Direction Selection Handler
    // Purpose: Manages exclusive selection between long and short directions
    // +------------------------------------------------------------------+
    function initializeDirectionSelection() {
      if (!directionLong || !directionShort) return;

      // Long direction click handler
      directionLong.addEventListener("click", () => {
        // Deselect short if active
        if (directionShort.classList.contains("active-selection")) {
          directionShort.classList.remove("active-selection");
        }

        // Toggle long selection
        if (directionLong.classList.contains("active-selection")) {
          directionLong.classList.remove("active-selection");
          selectedDirection = null;
        } else {
          directionLong.classList.add("active-selection");
          selectedDirection = "long";
        }

        checkDirectionReadiness();
        console.log(`Direction selected: ${selectedDirection || "none"}`);
      });

      // Short direction click handler
      directionShort.addEventListener("click", () => {
        // Deselect long if active
        if (directionLong.classList.contains("active-selection")) {
          directionLong.classList.remove("active-selection");
        }

        // Toggle short selection
        if (directionShort.classList.contains("active-selection")) {
          directionShort.classList.remove("active-selection");
          selectedDirection = null;
        } else {
          directionShort.classList.add("active-selection");
          selectedDirection = "short";
        }

        checkDirectionReadiness();
        console.log(`Direction selected: ${selectedDirection || "none"}`);
      });
    }

    // +------------------------------------------------------------------+
    // Box 7: Buy Button Handler
    // Purpose: Handles buy button execution based on direction
    // +------------------------------------------------------------------+
    function initializeBuyButton() {
      if (!buyButton) return;

      buyButton.addEventListener("click", () => {
        if (selectedDirection === "long") {
          const pair = window.currentActivePair || "Unknown";
          console.log(`Executing BUY trade for ${pair} with Long direction`);
          alert(`BUY order placed!\nPair: ${pair}\nDirection: Long`);
        } else {
          console.log("Buy button clicked but Long direction not selected");
        }
      });
    }

    // +------------------------------------------------------------------+
    // Box 8: Sell Button Handler
    // Purpose: Handles sell button execution based on direction
    // +------------------------------------------------------------------+
    function initializeSellButton() {
      if (!sellButton) return;

      sellButton.addEventListener("click", () => {
        if (selectedDirection === "short") {
          const pair = window.currentActivePair || "Unknown";
          console.log(`Executing SELL trade for ${pair} with Short direction`);
          alert(`SELL order placed!\nPair: ${pair}\nDirection: Short`);
        } else {
          console.log("Sell button clicked but Short direction not selected");
        }
      });
    }

    // +------------------------------------------------------------------+
    // Box 9: Content Button Handler
    // Purpose: Handles analysis content display for non-entry timeframes
    // +------------------------------------------------------------------+
    function initializeContentButton() {
      if (!contentButton) return;

      contentButton.addEventListener("click", () => {
        if (selectedDirection) {
          const directionText =
            selectedDirection === "long" ? "Bullish" : "Bearish";
          const timeframeLabel =
            window.labelMap && window.activeTab
              ? window.labelMap[window.activeTab] || "Analysis"
              : "Analysis";
          const pair = window.currentActivePair || "Unknown";

          console.log(
            `Analysis requested for ${directionText} ${timeframeLabel} on ${pair}`
          );
          alert(
            `${directionText} ${timeframeLabel} Analysis\nPair: ${pair}\nDirection: ${selectedDirection}`
          );
        } else {
          console.log("Content button clicked but no direction selected");
        }
      });
    }

    // +------------------------------------------------------------------+
    // Box 10: Integration with Main Script
    // Purpose: Exposes system state to main script and listens for timeframe changes
    // +------------------------------------------------------------------+
    function initializeIntegration() {
      // Expose system state to global scope for main script access
      window.systemState = {
        getDirection: () => selectedDirection,
        getSystemReady: () => !!selectedDirection,
      };

      // Listen for timeframe changes from main script
      document.addEventListener("timeframeChanged", (e) => {
        console.log(`System: Timeframe changed to: ${e.detail.tabNum}`);
        if (window.updateView) {
          window.updateView();
        }
      });
    }

    // +------------------------------------------------------------------+
    // Box 11: System Module Initialization
    // Purpose: Orchestrates the complete system initialization process
    // +------------------------------------------------------------------+
    function initializeSystemModule() {
      console.log("Initializing System Module...");

      // Initialize direction selection handler
      initializeDirectionSelection();

      // Initialize button handlers
      initializeBuyButton();
      initializeSellButton();
      initializeContentButton();

      // Initialize integration
      initializeIntegration();

      console.log("System Module initialized successfully");
    }

    // Start initialization
    initializeSystemModule();
  }

  // +------------------------------------------------------------------+
  // Box 12: Module Execution
  // Purpose: Executes the system module after DOM is ready
  // +------------------------------------------------------------------+
  initializeSystemElements();
});
