// +------------------------------------------------------------------+
// Box 1: Level Tab Toggle and Selection
// Purpose: Toggles level numbers and updates level text on selection
// +------------------------------------------------------------------+
const levelTabText = document.querySelector(".level-tab-text");
const levelTabIcon = document.querySelector(".level-tab-icon");
const levelNumbers = document.querySelector(".level-numbers");

if (levelTabIcon && levelNumbers) {
  levelTabIcon.addEventListener("click", () => {
    levelNumbers.classList.toggle("hidden");
  });
}

if (levelNumbers) {
  levelNumbers.querySelectorAll("span").forEach((levelSpan) => {
    levelSpan.addEventListener("click", () => {
      const levelNum = parseInt(levelSpan.dataset.level);
      levelTabText.textContent = `Step ${convertToWord(levelNum)}`;
      levelNumbers.classList.add("hidden");
      console.log(`Level switched to: Level ${convertToWord(levelNum)}`);
    });
  });
}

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
// Box 2: Order Tab Toggle and Selection
// Purpose: Handles dynamic order type switching, updates button labels and prices, and enables editable price input for Limit and Stop orders
// +------------------------------------------------------------------+
const orderType = document.querySelector(".order-type");
const orderPrice = document.querySelector(".order-price");
const orderIcon = document.querySelector(".order-tab-icon");
const orderOptions = document.querySelector(".order-options");
const orderTabText = document.querySelector(".order-tab-text");

const defaultOrderType = document.querySelector(".default-order-type");
const buyOrderType = document.querySelector(".buy-order-type");
const sellOrderType = document.querySelector(".sell-order-type");
const defaultOrderPrice = document.querySelector(".default-order-price");
const buyOrderPrice = document.querySelector(".buy-order-price");
const sellOrderPrice = document.querySelector(".sell-order-price");

let currentOrder = "Market"; // Initial state
let optionsVisible = false; // Track toggle state

// Order type to label and price mapping
const orderConfig = {
  Market: { type: "Instant", price: "Market Price", editable: false },
  Limit: { type: "Limit", price: "Enter Limit Price", editable: true },
  Stop: { type: "Stop", price: "Enter Stop Price", editable: true },
};

if (orderIcon && orderOptions && orderTabText) {
  orderIcon.addEventListener("click", () => {
    if (optionsVisible) {
      // Hide options, show current order
      orderOptions.classList.add("hidden");
      orderTabText.classList.remove("hidden");
      optionsVisible = false;
    } else {
      // Determine next options based on current selection
      let nextOptions = [];

      if (currentOrder === "Market") {
        nextOptions = ["Limit", "Stop"];
      } else if (currentOrder === "Limit") {
        nextOptions = ["Market", "Stop"];
      } else if (currentOrder === "Stop") {
        nextOptions = ["Market", "Limit"];
      }

      // Clear and populate options
      orderOptions.innerHTML = "";
      nextOptions.forEach((type) => {
        const option = document.createElement("span");
        option.textContent = type;
        option.dataset.order = type;
        orderOptions.appendChild(option);
      });

      // Show options, hide current order
      orderOptions.classList.remove("hidden");
      orderTabText.classList.add("hidden");
      optionsVisible = true;
    }
  });
}

// Handle double-click to edit order price
if (orderPrice) {
  orderPrice.addEventListener("dblclick", () => {
    if (orderConfig[currentOrder].editable) {
      const input = document.createElement("input");
      input.type = "text";
      input.value =
        orderPrice.textContent === orderConfig[currentOrder].price
          ? ""
          : orderPrice.textContent;
      input.className = "order-price-input";
      orderPrice.replaceWith(input);
      input.focus();

      // Save changes on blur
      input.addEventListener("blur", () => {
        const newPrice = input.value.trim() || orderConfig[currentOrder].price;
        input.replaceWith(orderPrice);
        orderPrice.textContent = newPrice;

        // Update button prices
        if (defaultOrderPrice) defaultOrderPrice.textContent = newPrice;
        if (buyOrderPrice) buyOrderPrice.textContent = newPrice;
        if (sellOrderPrice) sellOrderPrice.textContent = newPrice;

        console.log(
          `Order price updated to: ${newPrice} for ${currentOrder} order`
        );
      });
    }
  });
}

// Handle selection and update button labels and prices
if (orderOptions) {
  orderOptions.addEventListener("click", (e) => {
    const selected = e.target.dataset.order;
    if (selected) {
      currentOrder = selected;
      orderType.textContent = `${selected} Order`;

      // Update button order types and prices
      const config = orderConfig[selected];
      if (defaultOrderType) defaultOrderType.textContent = config.type;
      if (buyOrderType) buyOrderType.textContent = config.type;
      if (sellOrderType) sellOrderType.textContent = config.type;

      // Reset order price to default for new selection
      const newPrice = config.price;
      if (orderPrice) orderPrice.textContent = newPrice;
      if (defaultOrderPrice) defaultOrderPrice.textContent = newPrice;
      if (buyOrderPrice) buyOrderPrice.textContent = newPrice;
      if (sellOrderPrice) sellOrderPrice.textContent = newPrice;

      // Show order text, hide options
      orderTabText.classList.remove("hidden");
      orderOptions.classList.add("hidden");
      optionsVisible = false;

      console.log(
        `Order type switched to: ${selected}, Label: ${config.type}, Price: ${newPrice}`
      );
    }
  });
}
