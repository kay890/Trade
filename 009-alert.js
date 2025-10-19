// 009alert.js

// +------------------------------------------------------------------+
// Box 1: DOM Ready Event Listener
// Purpose: Ensures DOM is loaded before initializing alert logic
// +------------------------------------------------------------------+
document.addEventListener("DOMContentLoaded", () => {
  // +------------------------------------------------------------------+
  // Box 2: DOM Element Selection
  // Purpose: Targets the terminal-indicator elements for updates
  // +------------------------------------------------------------------+
  const terminalIndicator = document.querySelector(".terminal-indicator");
  const indicatorText = document.querySelector(".indicator-text");
  const connectionHealthIcon = document.querySelector(
    ".connection-health-icon"
  );
  const positionCountIcon = document.querySelector(".position-count-icon");

  // CSS Filters for Icon Colors
  const GREEN_FILTER =
    "invert(40%) sepia(70%) saturate(2446%) hue-rotate(144deg) brightness(89%) contrast(94%)";
  const RED_FILTER =
    "invert(51%) sepia(51%) saturate(6647%) hue-rotate(331deg) brightness(106%) contrast(113%)";
  const DEFAULT_FILTER = "";

  // +------------------------------------------------------------------+
  // Box 3: Default State Function
  // Purpose: Resets the terminal-indicator to its default state
  // +------------------------------------------------------------------+
  function resetToDefault() {
    if (terminalIndicator) {
      terminalIndicator.style.backgroundColor = "black";
    }
    if (indicatorText) {
      indicatorText.textContent = "Trade Ongoing: Wait For Result";
    }
  }

  // +------------------------------------------------------------------+
  // Box 4: Display Temporary Message Function
  // Purpose: Displays a temporary message with specified color for 5 seconds
  // +------------------------------------------------------------------+
  function displayTemporaryMessage(message, color) {
    if (terminalIndicator) {
      terminalIndicator.style.backgroundColor = color;
    }
    if (indicatorText) {
      indicatorText.textContent = message;
    }
    setTimeout(resetToDefault, 5000);
  }

  // +------------------------------------------------------------------+
  // Box 5: Display Persistent Message Function
  // Purpose: Displays a persistent message with red color until resolved
  // +------------------------------------------------------------------+
  function displayPersistentMessage(message) {
    if (terminalIndicator) {
      terminalIndicator.style.backgroundColor = "red";
    }
    if (indicatorText) {
      indicatorText.textContent = message;
    }
    // Resolution handled by external event (e.g., "errorResolved")
  }

  // +------------------------------------------------------------------+
  // Box 6: Event Listeners for Success, Error, and Resolution
  // Purpose: Listens for custom events dispatched from traderequest.js
  // +------------------------------------------------------------------+
  window.addEventListener("tradeSuccess", (event) => {
    const message = event.detail.message || "Order Placed Successfully";
    displayTemporaryMessage(message, "#089981");
  });

  window.addEventListener("tradeError", (event) => {
    const message = event.detail.message || "Order Failed";
    const isPersistent = event.detail.persistent || false;
    if (isPersistent) {
      displayPersistentMessage(message);
    } else {
      displayTemporaryMessage(message, "#ff444f");
    }
  });

  window.addEventListener("errorResolved", () => {
    resetToDefault();
  });

  // +------------------------------------------------------------------+
  // Box 7: Connection Health Monitoring
  // Purpose: Monitors MetaApi, WebSocket, and internet connection status
  // +------------------------------------------------------------------+
  function updateConnectionHealth() {
    let isBadConnection = false;

    // Check MetaApi connection
    if (
      !window.connection ||
      !window.connection.terminalState?.connected ||
      !window.connection.terminalState?.connectedToBroker
    ) {
      isBadConnection = true;
    }

    // Check internet connection
    if (!navigator.onLine) {
      isBadConnection = true;
    }

    // Update icon color
    if (connectionHealthIcon) {
      connectionHealthIcon.style.filter = isBadConnection
        ? RED_FILTER
        : DEFAULT_FILTER;
    }
  }

  // Initial check
  updateConnectionHealth();

  // Listen for online/offline events
  window.addEventListener("online", updateConnectionHealth);
  window.addEventListener("offline", updateConnectionHealth);

  // Periodic check for MetaApi (every 5 seconds)
  setInterval(updateConnectionHealth, 5000);

  // +------------------------------------------------------------------+
  // Box 8: Position Count Monitoring
  // Purpose: Monitors the number of active positions and updates icon color
  // +------------------------------------------------------------------+
  function updatePositionCount() {
    if (!window.connection || !window.connection.terminalState) {
      return;
    }

    const positions = window.connection.terminalState.positions || [];
    const positionCount = positions.length;

    if (positionCountIcon) {
      if (positionCount === 0) {
        positionCountIcon.style.filter = DEFAULT_FILTER;
      } else if (positionCount === 1) {
        positionCountIcon.style.filter = GREEN_FILTER;
      } else {
        positionCountIcon.style.filter = RED_FILTER;
      }
    }
  }

  // Initial check
  updatePositionCount();

  // Periodic check (every 1 second)
  setInterval(updatePositionCount, 1000);

  console.log("Alert Module initialized successfully");
  resetToDefault(); // Set default state on load
});
