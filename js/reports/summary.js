import { fetchSalesData } from "../db/db.js";

document.addEventListener("DOMContentLoaded", async function () {
  const summaryGrid = document.getElementById("summary-grid-body"); // grid body
  const grandDiscountEl = document.getElementById("grand-discount");
  const grandTotalEl = document.getElementById("grand-total");

  try {
    const salesData = await fetchSalesData();
    const summary = calculateSummary(salesData);

    renderSummary(summary, summaryGrid);
    updateGrandTotals(summary, grandDiscountEl, grandTotalEl);
  } catch (error) {
    console.error("Error fetching summary data:", error);
  }
});

// Helper function to format numbers with thousand separators
function formatNumber(num) {
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

// Calculate summary from salesData
function calculateSummary(salesData) {
  const summaryMap = {};
  let grandDiscount = 0;
  let grandTotal = 0;

  salesData.forEach((sale) => {
    const customerId = sale.customer_id;
    if (!summaryMap[customerId]) {
      summaryMap[customerId] = { discount: 0, amount: 0 };
    }

    sale.lines.forEach((line) => {
      const totalPrice = line.price * line.qty;
      const discountAmount = (totalPrice * line.discount_perc) / 100;

      summaryMap[customerId].discount += discountAmount;
      summaryMap[customerId].amount += totalPrice - discountAmount;

      grandDiscount += discountAmount;
      grandTotal += totalPrice - discountAmount;
    });
  });

  summaryMap["GRAND_TOTALS"] = { discount: grandDiscount, amount: grandTotal };
  return summaryMap;
}

// Render grid version
function renderSummary(summary, gridBody) {
  gridBody.innerHTML = ""; // Clear previous data

  Object.keys(summary).forEach((customerId) => {
    if (customerId === "GRAND_TOTALS") return;

    // Create 3 grid cells per row
    const idCell = document.createElement("div");
    idCell.className = "border-b px-4 py-2";
    idCell.textContent = customerId;

    const discountCell = document.createElement("div");
    discountCell.className = "border-b px-4 py-2 text-right text-red-600";
    discountCell.textContent = formatNumber(summary[customerId].discount);

    const amountCell = document.createElement("div");
    amountCell.className = "border-b px-4 py-2 text-right text-green-600";
    amountCell.textContent = formatNumber(summary[customerId].amount);

    // Append to grid body
    gridBody.appendChild(idCell);
    gridBody.appendChild(discountCell);
    gridBody.appendChild(amountCell);
  });
}

// Update total display
function updateGrandTotals(summary, discountEl, totalEl) {
  discountEl.textContent = formatNumber(summary["GRAND_TOTALS"].discount);
  totalEl.textContent = formatNumber(summary["GRAND_TOTALS"].amount);
}
