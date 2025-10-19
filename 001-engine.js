// engine.js
console.log("Engine.js loaded");

// +------------------------------------------------------------------+
// Box 1: Import MetaApi SDK
// Purpose: Enables connection to MetaApi trading account
// +------------------------------------------------------------------+
import MetaApi from "https://cdn.jsdelivr.net/npm/metaapi.cloud-sdk/+esm";

// +------------------------------------------------------------------+
// Box 2: Configuration Setup
// Purpose: Stores credentials for account connection
// +------------------------------------------------------------------+
const CONFIG = {
  token:
    "eyJhbGciOiJSUzUxMiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiIzMzY1YjM4YjhiZTZlNjFlMzRlMWVlNDhjNDU4ZWFmNSIsImFjY2Vzc1J1bGVzIjpbeyJpZCI6InRyYWRpbmctYWNjb3VudC1tYW5hZ2VtZW50LWFwaSIsIm1ldGhvZHMiOlsidHJhZGluZy1hY2NvdW50LW1hbmFnZW1lbnQtYXBpOnJlc3Q6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiXSwicmVzb3VyY2VzIjpbImFjY291bnQ6JFVTRVJfSUQkOjk2NmZiYTA0LTg0ZDQtNDk1MC1hODQzLWY5ZTYzNzJiN2UyYSJdfSx7ImlkIjoibWV0YWFwaS1yZXN0LWFwaSIsIm1ldGhvZHMiOlsibWV0YWFwaS1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciIsIndyaXRlciJdLCJyZXNvdXJjZXMiOlsiYWNjb3VudDokVVNFUl9JRCQ6OTY2ZmJhMDQtODRkNC00OTUwLWE4NDMtZjllNjM3MmI3ZTJhIl19LHsiaWQiOiJtZXRhYXBpLXJwYy1hcGkiLCJtZXRob2RzIjpbIm1ldGFhcGktYXBpOndzOnB1YmxpYzoqOioiXSwicm9sZXMiOlsicmVhZGVyIiwid3JpdGVyIl0sInJlc291cmNlcyI6WyJhY2NvdW50OiRVU0VSX0lEJDo5NjZmYmEwNC04NGQ0LTQ5NTAtYTg0My1mOWU2MzcyYjdlMmEiXX0seyJpZCI6Im1ldGFhcGktcmVhbC10aW1lLXN0cmVhbWluZy1hcGkiLCJtZXRob2RzIjpbIm1ldGFhcGktYXBpOndzOnB1YmxpYzoqOioiXSwicm9sZXMiOlsicmVhZGVyIiwid3JpdGVyIl0sInJlc291cmNlcyI6WyJhY2NvdW50OiRVU0VSX0lEJDo5NjZmYmEwNC04NGQ0LTQ5NTAtYTg0My1mOWU2MzcyYjdlMmEiXX1dLCJpZ25vcmVSYXRlTGltaXRzIjpmYWxzZSwidG9rZW5JZCI6IjIwMjEwMjEzIiwiaW1wZXJzb25hdGVkIjpmYWxzZSwicmVhbFVzZXJJZCI6IjMzNjViMzhiOGJlNmU2MWUzNGUxZWU0OGM0NThlYWY1IiwiaWF0IjoxNzU5MTQxMTQ4fQ.JnsbgXC_NJsMTqfS5s4MLaxsCmthjCXPx118Wdf6kd2IG8iFUtnmkWjvDZLg0JktY_-Sh2AdztzJxROv0Btlshsn0oL8Q_ZBo5jER_i0ZS7-03pWYgg3wpbwvhNjmsvU9TCSqNuegi0oXLUJRm8lU_fPo-FFZVLPOJc0Dik-gxtNlXxvyoymtf_ziJSxSCzOTNDIoZUJ1x8i02zBoGCdLW6hpkuVGOVA3ofyKd5X3QPrKYfjZYqUCIxoERCqnXkH4xqaXJ5NtpuXANHzlSOgdUpxCby-lEWqM-a5kHGnVBZQj4bpTb-ETP4fR4YfjmOiH9o0inMB2dDvPJZsogA59DX_FMdkbTE7WRzeTdEk70GjzvxStzUpnR5hm0eoNU_VWia30Nxu2q7SKhUCMMuAEDCkWHIJu3NpDbaS55Idz7sUWUEwHatirYdzm8Mu9Af1l10zVhvAYuSDhSviVS_mqCpVEE3ZY_lPjUV0cLlNv7QMnNmQ6kG9phsdUDqCbgNQ3Hj4H8SLv2WQTVnAoUbgaNGSqglKkg1G8m0kWNbWHYk0AxGlUYTWp4AvowIrvtpHGo9xJIkQ80lyOF3FpPgl7MFFXBslauOFDuFJ2RGCCxsSb1Y4Wtp6GqLb5ljcL-K8ewTRj2IgxBTHTKv-BSDCYcy-jLOTkFGdQ7OVFESai1k", // Add your MetaApi token here
  accountId: "966fba04-84d4-4950-a843-f9e6372b7e2a", // Add your MetaApi account ID
};

// +------------------------------------------------------------------+
// Box 3: MetaApi Initialization
// Purpose: Prepares API and account reference
// +------------------------------------------------------------------+
const api = new MetaApi(CONFIG.token);
let account = null;
let connection = null;

// +------------------------------------------------------------------+
// Box 4: Connect to MetaApi Account
// Purpose: Establishes connection to the trading account and exposes globally
// +------------------------------------------------------------------+
async function connectToAccount() {
  try {
    account = await api.metatraderAccountApi.getAccount(CONFIG.accountId);
    console.log("✅ Account object retrieved");

    await account.waitConnected();
    console.log("🔗 Connected to MetaApi account successfully");

    connection = account.getStreamingConnection();
    await connection.connect();
    await connection.waitSynchronized();
    console.log("🚀 Streaming connection established");

    // Expose globally for other scripts
    window.account = account;
    window.connection = connection;
  } catch (error) {
    console.error("❌ Failed to connect to MetaApi:", error.message);
  }
}

// +------------------------------------------------------------------+
// Box 5: Balance Fetch Loop
// Purpose: Continuously updates balance display in the UI
// +------------------------------------------------------------------+
async function fetchBalanceLoop() {
  const balanceElement = document.querySelector(".balance");

  if (!balanceElement) {
    console.warn("⚠️ Balance element not found in DOM");
    return;
  }

  while (true) {
    try {
      if (!account || !connection) {
        await connectToAccount();
      }

      const accountInfo = connection.terminalState.accountInformation;
      const balance = accountInfo.balance.toFixed(2);
      balanceElement.textContent = `Balance: $${balance}`;
      console.log(`💰 Updated balance: $${balance}`);
    } catch (error) {
      console.error("⚠️ Error fetching balance:", error.message);
    }

    await new Promise((resolve) => setTimeout(resolve, 5000)); // Update every 5 seconds
  }
}

// +------------------------------------------------------------------+
// Box 6: Start Engine
// Purpose: Begins connection and balance monitoring
// +------------------------------------------------------------------+
document.addEventListener("DOMContentLoaded", () => {
  fetchBalanceLoop();
});
