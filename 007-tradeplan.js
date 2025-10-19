// tradeplan.js

// +------------------------------------------------------------------+
// Box 1: DOM Ready Event Listener
// Purpose: Ensures DOM is loaded before initializing trade plan logic
// +------------------------------------------------------------------+
document.addEventListener("DOMContentLoaded", () => {
  // +------------------------------------------------------------------+
  // Box 2: Step-to-Lot Size Mapping
  // Purpose: Defines lot sizes for each step
  // +------------------------------------------------------------------+
  const lotSizes = {
    1: 0.5,
    2: 0.75,
    3: 1.1,
    4: 1.5,
    5: 2.2,
    6: 3,
    7: 4.5,
    8: 6.7,
    9: 10,
    10: 15,
  };

  // +------------------------------------------------------------------+
  // Box 3: Element Selection
  // Purpose: Targets level number spans and amount display elements for all buttons
  // +------------------------------------------------------------------+
  const levelSpans = document.querySelectorAll(".level-numbers span");
  const defaultAmount = document.querySelector(".default-amount");
  const buyAmount = document.querySelector(".buy-amount");
  const sellAmount = document.querySelector(".sell-amount");
  const levelTabText = document.querySelector(".level-tab-text");
  const balanceElement = document.querySelector(".balance");

  // State for manual selection
  let manualSelectionEnabled = true;

  // +------------------------------------------------------------------+
  // Box 4: Step Selection Handler
  // Purpose: Updates lot size display for default, buy, and sell buttons when a step is selected
  // +------------------------------------------------------------------+
  levelSpans.forEach((span) => {
    span.addEventListener("click", () => {
      if (!manualSelectionEnabled) {
        console.log("Manual step selection disabled - Invalid balance");
        return;
      }
      const step = parseInt(span.dataset.level);
      const lotSize = lotSizes[step] || 0;

      // Update lot size for default button
      if (defaultAmount) {
        defaultAmount.textContent = lotSize.toFixed(3);
      }

      // Update lot size for buy button
      if (buyAmount) {
        buyAmount.textContent = lotSize.toFixed(3);
      }

      // Update lot size for sell button
      if (sellAmount) {
        sellAmount.textContent = lotSize.toFixed(3);
      }

      console.log(
        `Step ${step} selected — Lot Size: ${lotSize} applied to default, buy, and sell buttons`
      );
    });
  });

  // +------------------------------------------------------------------+
  // Box 5: Default Step Initialization
  // Purpose: Sets Step 1 as the default level on page load
  // +------------------------------------------------------------------+
  const defaultStep = 1;
  const defaultLotSize = lotSizes[defaultStep] || 0;

  // Update lot size for default button
  if (defaultAmount) {
    defaultAmount.textContent = defaultLotSize.toFixed(3);
  }

  // Update lot size for buy button
  if (buyAmount) {
    buyAmount.textContent = defaultLotSize.toFixed(3);
  }

  // Update lot size for sell button
  if (sellAmount) {
    sellAmount.textContent = defaultLotSize.toFixed(3);
  }

  console.log(
    `Default Step ${defaultStep} initialized — Lot Size: ${defaultLotSize} applied to default, buy, and sell buttons`
  );

  // +------------------------------------------------------------------+
  // Box 6: Balance Range to Step Mapping
  // Purpose: Defines step selection based on balance ranges
  // +------------------------------------------------------------------+
  const balanceRanges = [
    { step: 1, min: 1.5, max: 2.99 },
    { step: 2, min: 3, max: 6.49 },
    { step: 3, min: 6.5, max: 9.99 },
    { step: 4, min: 10, max: 17.99 },
    { step: 5, min: 18, max: 29.99 },
    { step: 6, min: 30, max: 44.99 },
    { step: 7, min: 45, max: 69.99 },
    { step: 8, min: 70, max: 99.99 },
    { step: 9, min: 100, max: 159.99 },
    { step: 10, min: 160, max: 240 },
  ];

  // +------------------------------------------------------------------+
  // Box 7: Get Step from Balance Function
  // Purpose: Determines step based on current balance
  // +------------------------------------------------------------------+
  function getStepFromBalance() {
    if (!balanceElement) return null;
    const balanceText = balanceElement.textContent.replace(/[^0-9.]/g, ""); // Extract number from "Balance: $440,980.01"
    const balance = parseFloat(balanceText);
    if (isNaN(balance)) return null;

    for (const range of balanceRanges) {
      if (balance >= range.min && balance <= range.max) {
        return range.step;
      }
    }
    return null;
  }

  // +------------------------------------------------------------------+
  // Box 8: Update Step and Lot Size from Balance
  // Purpose: Updates step and lot size based on balance, with error handling
  // +------------------------------------------------------------------+
  function updateStepFromBalance() {
    const step = getStepFromBalance();
    let lotSize;
    if (step === null) {
      window.dispatchEvent(
        new CustomEvent("tradeError", {
          detail: { message: "Invalid step balance", persistent: true },
        })
      );
      lotSize = 0;
      manualSelectionEnabled = false; // Disable manual selection
    } else {
      window.dispatchEvent(new CustomEvent("errorResolved"));
      lotSize = lotSizes[step] || 0;
      manualSelectionEnabled = true; // Enable manual selection
    }

    // Update lot size for default button
    if (defaultAmount) {
      defaultAmount.textContent = lotSize.toFixed(3);
    }

    // Update lot size for buy button
    if (buyAmount) {
      buyAmount.textContent = lotSize.toFixed(3);
    }

    // Update lot size for sell button
    if (sellAmount) {
      sellAmount.textContent = lotSize.toFixed(3);
    }

    // Update level tab text
    if (levelTabText) {
      levelTabText.textContent = `Step ${convertToWord(step || "N/A")}`;
    }

    console.log(
      `Automatic step ${
        step || "N/A"
      } selected from balance — Lot Size: ${lotSize}`
    );
  }

  // +------------------------------------------------------------------+
  // Box 9: Step Word Conversion Function
  // Purpose: Converts step number to word (e.g., 1 to "One")
  // +------------------------------------------------------------------+
  function convertToWord(num) {
    const words = [
      "One",
      "Two",
      "Three",
      "Four",
      "Five",
      "Six",
      "Seven",
      "Eight",
      "Nine",
      "Ten",
    ];
    return words[num - 1] || num;
  }

  // +------------------------------------------------------------------+
  // Box 10: Balance Update Listener
  // Purpose: Periodically checks balance and updates step
  // +------------------------------------------------------------------+
  // Initial update
  updateStepFromBalance();

  // Check every 5 seconds for balance changes
  setInterval(updateStepFromBalance, 5000);
});
