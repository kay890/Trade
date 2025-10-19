// traderequest.js

// +------------------------------------------------------------------+
// Box 1: DOM Ready Event Listener
// Purpose: Ensures DOM is loaded before initializing trade request logic
// +------------------------------------------------------------------+
document.addEventListener("DOMContentLoaded", () => {
  // +------------------------------------------------------------------+
  // Box 2: Wait for Engine and Tradeplan Scripts
  // Purpose: Ensures engine.js and tradeplan.js globals are available before initialization
  // +------------------------------------------------------------------+
  function waitForDependencies() {
    return new Promise((resolve) => {
      const checkInterval = setInterval(() => {
        if (
          window.buyButton &&
          window.sellButton &&
          window.currentActivePair &&
          window.activeTab
        ) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 50);

      // Timeout after 2 seconds
      setTimeout(() => {
        clearInterval(checkInterval);
        console.warn(
          "traderequest.js: Dependency timeout - continuing with available elements"
        );
        resolve();
      }, 2000);
    });
  }

  // +------------------------------------------------------------------+
  // Box 3: Trade Execution Initialization
  // Purpose: Sets up buy and sell button event handlers for trade execution
  // +------------------------------------------------------------------+
  async function initializeTradeRequest() {
    await waitForDependencies();

    // DOM Elements
    const buyButton = window.buyButton;
    const sellButton = window.sellButton;
    const defaultAmount = document.querySelector(".default-amount");
    const orderType = document.querySelector(".order-type");

    // Trade Configuration
    const TAKE_PROFIT_POINTS = 620;
    const STOP_LOSS_POINTS = 380;
    const POINT_TO_PRICE_FACTOR = 100; // Adjust based on instrument tick size (e.g., 0.01 per point)

    // +------------------------------------------------------------------+
    // Box 4: Buy Button Handler
    // Purpose: Places a market buy order with the selected lot size and sets TP/SL
    // +------------------------------------------------------------------+
    if (buyButton) {
      buyButton.addEventListener("click", async () => {
        // Check if order type is Market (Instant)
        if (orderType && orderType.textContent !== "Market Order") {
          console.log("Buy trade requires Market Order (Instant) selection");
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: {
                message: "Invalid Order Type: Select Market Order",
                persistent: false,
              },
            })
          );
          return;
        }

        // Get lot size from default-amount
        const lotSizeText = defaultAmount ? defaultAmount.textContent : "0.000";
        const lotSize = parseFloat(lotSizeText);
        if (isNaN(lotSize) || lotSize <= 0) {
          console.log("Invalid lot size for buy trade:", lotSizeText);
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: { message: "Invalid Lot Size", persistent: false },
            })
          );
          return;
        }

        // Get current pair and map to Deriv MT5 symbol
        const pair = window.currentActivePair || "v25";
        const symbol =
          pair.toUpperCase() === "V25"
            ? "Volatility 25 Index"
            : "Volatility 10 Index";

        // Check MetaApi connection
        if (!window.connection || !window.connection.terminalState?.connected) {
          console.log("MetaApi connection not available for buy trade");
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: {
                message: "MetaApi Connection Unavailable",
                persistent: true,
              },
            })
          );
          return;
        }

        try {
          const order = await window.connection.createMarketBuyOrder(
            symbol,
            lotSize
          );
          const positionId = order?.positionId || "N/A";
          if (positionId !== "N/A") {
            // Set TP and SL for the position
            const rpcConnection = window.account.getRPCConnection();
            await rpcConnection.connect();
            await rpcConnection.waitSynchronized();
            const position = await rpcConnection.getPosition(positionId);
            const openPrice = position?.openPrice;
            if (openPrice) {
              const takeProfitPrice =
                openPrice + TAKE_PROFIT_POINTS / POINT_TO_PRICE_FACTOR;
              const stopLossPrice =
                openPrice - STOP_LOSS_POINTS / POINT_TO_PRICE_FACTOR;
              if (takeProfitPrice <= 0 || stopLossPrice <= 0) {
                console.error("Invalid TP/SL prices calculated:", {
                  takeProfitPrice,
                  stopLossPrice,
                });
                throw new Error("Invalid TP/SL values");
              }
              await rpcConnection.modifyPosition(
                positionId,
                stopLossPrice,
                takeProfitPrice
              );
              // Dispatch trade details event
              const tradeData = {
                tradeId: positionId,
                volume: lotSize,
                entryPrice: openPrice,
                takeProfit: takeProfitPrice,
                stopLoss: stopLossPrice,
                orderStatus: "Buy Successful",
                tradePair: pair,
              };
              window.dispatchEvent(
                new CustomEvent("tradePlaced", { detail: tradeData })
              );
              console.log(
                `Buy trade placed: Pair: ${pair}, Lot Size: ${lotSize}, Position ID: ${positionId}, TP: ${takeProfitPrice}, SL: ${stopLossPrice}`
              );
              alert(
                `Buy order placed!\nPair: ${pair}\nLot Size: ${lotSize}\nPosition ID: ${positionId}\nTP: ${takeProfitPrice}\nSL: ${stopLossPrice}`
              );
              window.dispatchEvent(
                new CustomEvent("tradeSuccess", {
                  detail: { message: "Buy Order Placed" },
                })
              );
            } else {
              console.warn(
                "⚠️ Entry price not available for position:",
                positionId
              );
              window.dispatchEvent(
                new CustomEvent("tradeError", {
                  detail: {
                    message: "Entry Price Unavailable",
                    persistent: false,
                  },
                })
              );
            }
          } else {
            console.warn("⚠️ No position ID returned for buy order.");
            window.dispatchEvent(
              new CustomEvent("tradeError", {
                detail: {
                  message: "No Position ID Returned",
                  persistent: false,
                },
              })
            );
          }
        } catch (error) {
          console.error("Buy trade failed:", error.message);
          alert("Failed to place buy order. Please try again.");
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: {
                message: "Buy Order Failed: " + error.message,
                persistent: false,
              },
            })
          );
        }
      });
    }

    // +------------------------------------------------------------------+
    // Box 5: Sell Button Handler
    // Purpose: Places a market sell order with the selected lot size and sets TP/SL
    // +------------------------------------------------------------------+
    if (sellButton) {
      sellButton.addEventListener("click", async () => {
        // Check if order type is Market (Instant)
        if (orderType && orderType.textContent !== "Market Order") {
          console.log("Sell trade requires Market Order (Instant) selection");
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: {
                message: "Invalid Order Type: Select Market Order",
                persistent: false,
              },
            })
          );
          return;
        }

        // Get lot size from default-amount
        const lotSizeText = defaultAmount ? defaultAmount.textContent : "0.000";
        const lotSize = parseFloat(lotSizeText);
        if (isNaN(lotSize) || lotSize <= 0) {
          console.log("Invalid lot size for sell trade:", lotSizeText);
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: { message: "Invalid Lot Size", persistent: false },
            })
          );
          return;
        }

        // Get current pair and map to Deriv MT5 symbol
        const pair = window.currentActivePair || "v25";
        const symbol =
          pair.toUpperCase() === "V25"
            ? "Volatility 25 Index"
            : "Volatility 10 Index";

        // Check MetaApi connection
        if (!window.connection || !window.connection.terminalState?.connected) {
          console.log("MetaApi connection not available for sell trade");
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: {
                message: "MetaApi Connection Unavailable",
                persistent: true,
              },
            })
          );
          return;
        }

        try {
          const order = await window.connection.createMarketSellOrder(
            symbol,
            lotSize
          );
          const positionId = order?.positionId || "N/A";
          if (positionId !== "N/A") {
            // Set TP and SL for the position
            const rpcConnection = window.account.getRPCConnection();
            await rpcConnection.connect();
            await rpcConnection.waitSynchronized();
            const position = await rpcConnection.getPosition(positionId);
            const openPrice = position?.openPrice;
            if (openPrice) {
              const takeProfitPrice =
                openPrice - TAKE_PROFIT_POINTS / POINT_TO_PRICE_FACTOR;
              const stopLossPrice =
                openPrice + STOP_LOSS_POINTS / POINT_TO_PRICE_FACTOR;
              if (takeProfitPrice <= 0 || stopLossPrice <= 0) {
                console.error("Invalid TP/SL prices calculated:", {
                  takeProfitPrice,
                  stopLossPrice,
                });
                throw new Error("Invalid TP/SL values");
              }
              await rpcConnection.modifyPosition(
                positionId,
                stopLossPrice,
                takeProfitPrice
              );
              // Dispatch trade details event
              const tradeData = {
                tradeId: positionId,
                volume: lotSize,
                entryPrice: openPrice,
                takeProfit: takeProfitPrice,
                stopLoss: stopLossPrice,
                orderStatus: "Sell Successful",
                tradePair: pair,
              };
              window.dispatchEvent(
                new CustomEvent("tradePlaced", { detail: tradeData })
              );
              console.log(
                `Sell trade placed: Pair: ${pair}, Lot Size: ${lotSize}, Position ID: ${positionId}, TP: ${takeProfitPrice}, SL: ${stopLossPrice}`
              );
              alert(
                `Sell order placed!\nPair: ${pair}\nLot Size: ${lotSize}\nPosition ID: ${positionId}\nTP: ${takeProfitPrice}\nSL: ${stopLossPrice}`
              );
              window.dispatchEvent(
                new CustomEvent("tradeSuccess", {
                  detail: { message: "Sell Order Placed" },
                })
              );
            } else {
              console.warn(
                "⚠️ Entry price not available for position:",
                positionId
              );
              window.dispatchEvent(
                new CustomEvent("tradeError", {
                  detail: {
                    message: "Entry Price Unavailable",
                    persistent: false,
                  },
                })
              );
            }
          } else {
            console.warn("⚠️ No position ID returned for sell order.");
            window.dispatchEvent(
              new CustomEvent("tradeError", {
                detail: {
                  message: "No Position ID Returned",
                  persistent: false,
                },
              })
            );
          }
        } catch (error) {
          console.error("Sell trade failed:", error.message);
          alert("Failed to place sell order. Please try again.");
          window.dispatchEvent(
            new CustomEvent("tradeError", {
              detail: {
                message: "Sell Order Failed: " + error.message,
                persistent: false,
              },
            })
          );
        }
      });
    }

    console.log("Trade Request Module initialized successfully");
  }

  // +------------------------------------------------------------------+
  // Box 6: Module Execution
  // Purpose: Executes the trade request module after DOM and dependencies are ready
  // +------------------------------------------------------------------+
  initializeTradeRequest();
});
