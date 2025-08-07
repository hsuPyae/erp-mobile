import { fetchSalesData, fetchProducts } from "../db/db.js";

document.addEventListener("DOMContentLoaded", async function () {
  const detailsGrid = document.getElementById("details-grid-body");
  const totalQtyEl = document.getElementById("total-qty");
  const totalDiscountEl = document.getElementById("total-discount");
  const totalAmountEl = document.getElementById("total-amount");

  try {
    const salesData = await fetchSalesData();
    const productsData = await fetchProducts();
    const details = calculateDetails(salesData, productsData);

    renderDetails(details, detailsGrid);
    updateTotal(details, totalQtyEl, totalDiscountEl, totalAmountEl);
  } catch (error) {
    console.error("Error fetching details data:", error);
  }
});

// Helper function to format numbers with thousand separators
function formatNumber(num) {
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

function calculateDetails(salesData, productsData) {
  const detailsMap = {};
  let totalQty = 0;
  let totalDiscount = 0;
  let totalAmount = 0;

  salesData.forEach((sale) => {
    sale.lines.forEach((line) => {
      const productId = line.product_id;
      const productName =
        productsData[productId]?.name || `Product ${productId}`;
      if (!detailsMap[productId]) {
        detailsMap[productId] = {
          name: productName,
          qty: 0,
          discount: 0,
          amount: 0,
        };
      }

      const totalPrice = line.price * line.qty;
      const discountAmount = (totalPrice * line.discount_perc) / 100;

      detailsMap[productId].qty += line.qty;
      detailsMap[productId].discount += discountAmount;
      detailsMap[productId].amount += totalPrice - discountAmount;

      totalQty += line.qty;
      totalDiscount += discountAmount;
      totalAmount += totalPrice - discountAmount;
    });
  });

  detailsMap["TOTALS"] = {
    qty: totalQty,
    discount: totalDiscount,
    amount: totalAmount,
  };
  return detailsMap;
}

function renderDetails(details, gridBody) {
  gridBody.innerHTML = ""; // Clear previous data

  Object.keys(details).forEach((productId) => {
    if (productId === "TOTALS") return; // Skip totals

    const detail = details[productId];

    const row = document.createElement("div");
    row.className = "grid grid-cols-4 text-sm text-gray-800";

    row.innerHTML = `
      <div class="px-4 py-2">${detail.name}</div>
      <div class="px-4 py-2 text-right">${formatNumber(detail.qty)}</div>
      <div class="px-4 py-2 text-right text-red-500">${formatNumber(
        detail.discount
      )}</div>
      <div class="px-4 py-2 text-right text-green-600">${formatNumber(
        detail.amount
      )}</div>
    `;

    gridBody.appendChild(row);
  });
}

function updateTotal(details, qtyEl, discountEl, amountEl) {
  qtyEl.textContent = formatNumber(details["TOTALS"].qty);
  discountEl.textContent = formatNumber(details["TOTALS"].discount);
  amountEl.textContent = formatNumber(details["TOTALS"].amount);
}
