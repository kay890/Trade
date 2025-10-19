// tradedetails.js

// +------------------------------------------------------------------+
// Box 1: DOM Ready Event Listener
// Purpose: Ensures DOM is loaded before initializing trade details logic
// +------------------------------------------------------------------+
document.addEventListener("DOMContentLoaded", () => {
  // +------------------------------------------------------------------+
  // Box 2: DOM Element Selection with Retry
  // Purpose: Targets terminal elements and retries if not found initially
  // +------------------------------------------------------------------+
  let tradeIdText, volumeText, tpSlText, orderStatusText, tradePairText;

  function getTerminalElements() {
    return new Promise((resolve) => {
      let attempts = 0;
      const maxAttempts = 20; // Retry up to 2 seconds (100ms * 20)
      const interval = setInterval(() => {
        tradeIdText = document.querySelector(".terminal-tab .tradeidtext");
        volumeText = document.querySelector(".terminal-tab .volumetext");
        tpSlText = document.querySelector(".terminal-tab .positioncorestext");
        orderStatusText = document.querySelector(
          ".terminal-tab .orderstatustext"
        );
        tradePairText = document.querySelector(".terminal-tab .tradepairtext");

        if (
          tradeIdText &&
          volumeText &&
          tpSlText &&
          orderStatusText &&
          tradePairText
        ) {
          clearInterval(interval);
          console.log("Terminal elements found successfully");
          resolve(true);
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          console.warn(
            "Some terminal elements not found after retries. Check HTML structure and classes."
          );
          resolve(false);
        }
        attempts++;
      }, 100);
    });
  }

  // +------------------------------------------------------------------+
  // Box 3: Update Trade Details Function
  // Purpose: Updates terminal with trade details, clearing previous data
  // +------------------------------------------------------------------+
  function updateTradeDetails(tradeData) {
    // Clear previous data
    if (tradeIdText) tradeIdText.textContent = " 4175272914"; // Reset to default or empty if preferred
    if (volumeText) volumeText.textContent = "0.002";
    if (tpSlText) tpSlText.textContent = "117599.11, 117859.11, 117399.11";
    if (orderStatusText) orderStatusText.textContent = "Buy Successful";
    if (tradePairText) tradePairText.textContent = "v10";

    // Update with new data
    if (tradeIdText) {
      tradeIdText.textContent = tradeData.tradeId || "N/A";
    }
    if (volumeText) {
      volumeText.textContent = tradeData.volume.toFixed(3) || "0.000";
    }
    if (tpSlText) {
      tpSlText.textContent = `${tradeData.entryPrice.toFixed(2) || "0.00"}, ${
        tradeData.takeProfit.toFixed(2) || "0.00"
      }, ${tradeData.stopLoss.toFixed(2) || "0.00"}`;
    }
    if (orderStatusText) {
      orderStatusText.textContent = tradeData.orderStatus || "N/A";
    }
    if (tradePairText) {
      tradePairText.textContent = tradeData.tradePair || "N/A";
    }
    console.log("Trade details updated:", tradeData);
  }

  // +------------------------------------------------------------------+
  // Box 4: Trade Execution Listener
  // Purpose: Listens for trade events from traderequest.js and updates details
  // +------------------------------------------------------------------+
  getTerminalElements().then((success) => {
    if (success) {
      window.addEventListener("tradePlaced", (event) => {
        console.log("Trade Placed event received");
        const tradeData = event.detail;
        updateTradeDetails(tradeData);
      });
    }
    console.log("Trade Details Module initialized successfully");
  });
});
