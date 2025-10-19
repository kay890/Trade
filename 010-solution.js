// 010-solution.js

// +------------------------------------------------------------------+
// Box 1: DOM Ready Event Listener
// Purpose: Ensures DOM is loaded before initializing solution logic
// +------------------------------------------------------------------+
document.addEventListener("DOMContentLoaded", () => {
  // +------------------------------------------------------------------+
  // Box 2: Configuration
  // Purpose: Defines constants for trade restrictions
  // +------------------------------------------------------------------+
  const TRADE_COOLDOWN_MINUTES = 3; // Development mode: 3 minutes cooldown after trade completion
  const COOLDOWN_MS = TRADE_COOLDOWN_MINUTES * 60 * 1000; // Convert minutes to milliseconds

  // Global State
  let lastTradeClosureTime =
    parseInt(localStorage.getItem("lastTradeClosureTime")) || 0; // Retrieve from localStorage

  // DOM Elements for Countdown
  const countdownText = document.querySelector(".countdown-text");
  const countdownTime = document.querySelector(".countdown-time");

  // +------------------------------------------------------------------+
  // Box 3: Position Monitoring Function
  // Purpose: Checks for active positions and updates state
  // +------------------------------------------------------------------+
  function getActivePositionCount() {
    if (!window.connection || !window.connection.terminalState) {
      return 0;
    }
    const positions = window.connection.terminalState.positions || [];
    return positions.length;
  }

  // +------------------------------------------------------------------+
  // Box 4: Trade Allowance Check Function
  // Purpose: Determines if a new trade can be placed based on positions and cooldown
  // +------------------------------------------------------------------+
  function canPlaceTrade() {
    const activeCount = getActivePositionCount();
    if (activeCount > 0) {
      console.log("Trade blocked: Active position exists");
      return false;
    }

    const currentTime = Date.now();
    if (currentTime - lastTradeClosureTime < COOLDOWN_MS) {
      console.log("Trade blocked: Cooldown period active");
      return false;
    }

    return true;
  }

  // +------------------------------------------------------------------+
  // Box 5: Position Change Listener
  // Purpose: Monitors position changes and updates last closure time when positions close
  // +------------------------------------------------------------------+
  function monitorPositions() {
    let previousCount = getActivePositionCount();

    setInterval(() => {
      const currentCount = getActivePositionCount();
      if (currentCount < previousCount) {
        // A position has closed
        lastTradeClosureTime = Date.now();
        localStorage.setItem("lastTradeClosureTime", lastTradeClosureTime); // Store in localStorage
        console.log("Position closed. Cooldown started.");
        startCountdown();
      }
      previousCount = currentCount;
    }, 1000); // Check every second
  }

  // +------------------------------------------------------------------+
  // Box 6: Trade Request Interceptor
  // Purpose: Intercepts buy/sell button clicks to enforce restrictions
  // +------------------------------------------------------------------+
  if (window.buyButton) {
    const originalBuyListener = window.buyButton.onclick;
    window.buyButton.addEventListener(
      "click",
      (event) => {
        if (!canPlaceTrade()) {
          event.preventDefault();
          event.stopPropagation();
          // Dispatch error event for alert
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: {
                message: "Trade Blocked: Active Position or Cooldown Active",
                persistent: false,
              },
            })
          );
          return;
        }
        // Proceed with original trade logic
        if (originalBuyListener) originalBuyListener(event);
      },
      { capture: true }
    );
  }

  if (window.sellButton) {
    const originalSellListener = window.sellButton.onclick;
    window.sellButton.addEventListener(
      "click",
      (event) => {
        if (!canPlaceTrade()) {
          event.preventDefault();
          event.stopPropagation();
          // Dispatch error event for alert
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: {
                message: "Trade Blocked: Active Position or Cooldown Active",
                persistent: false,
              },
            })
          );
          return;
        }
        // Proceed with original trade logic
        if (originalSellListener) originalSellListener(event);
      },
      { capture: true }
    );
  }

  // +------------------------------------------------------------------+
  // Box 7: Countdown Function
  // Purpose: Starts and updates the countdown timer after trade closure
  // +------------------------------------------------------------------+
  function startCountdown() {
    let remainingTime = COOLDOWN_MS;

    // Set static countdown text
    if (countdownText) {
      countdownText.textContent = `${TRADE_COOLDOWN_MINUTES}hr`;
    }

    const countdownInterval = setInterval(() => {
      remainingTime -= 1000; // Decrease by 1 second

      if (remainingTime <= 0) {
        clearInterval(countdownInterval);
        localStorage.removeItem("lastTradeClosureTime"); // Clear storage when cooldown ends
        resetCountdown();
        return;
      }

      const minutes = Math.floor(remainingTime / 60000);
      const seconds = Math.floor((remainingTime % 60000) / 1000);

      if (countdownTime) {
        countdownTime.textContent = `Region /UTC, Time /Hr:00, Min:${minutes
          .toString()
          .padStart(2, "0")}, Sec:${seconds.toString().padStart(2, "0")}`;
      }
    }, 1000);
  }

  // +------------------------------------------------------------------+
  // Box 8: Reset Countdown Function
  // Purpose: Resets the countdown display to default
  // +------------------------------------------------------------------+
  function resetCountdown() {
    if (countdownText) {
      countdownText.textContent = "1hr";
    }
    if (countdownTime) {
      countdownTime.textContent = "Region /UTC, Time /Hr:01, Min:00";
    }
  }

  // Check for existing cooldown on load
  const currentTime = Date.now();
  if (currentTime - lastTradeClosureTime < COOLDOWN_MS) {
    startCountdown();
  }

  // Start monitoring
  monitorPositions();

  console.log("Solution Module initialized successfully");
});
