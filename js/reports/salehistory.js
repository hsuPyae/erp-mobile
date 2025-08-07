import { fetchSalesData, fetchProducts, fetchCustomers } from "../db/db.js";

document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("sales-history-container");

  try {
    const [sales, productsMap, customersMap] = await Promise.all([
      fetchSalesData(),
      fetchProducts(),
      fetchCustomers(), // We'll define it in the same IndexedDB style
    ]);

    if (!sales.length) {
      container.innerHTML =
        "<p class='text-center text-gray-500'>No sales transactions found.</p>";
      return;
    }
    sales.reverse().forEach((sale) => {
      const customerInfo = `${customersMap[sale.customer_id]?.customer_id} - ${
        customersMap[sale.customer_id]?.name
      }`;
      console.log(customerInfo);

      const total = sale.lines.reduce((acc, line) => {
        const totalPrice = line.price * line.qty;
        const discount = (totalPrice * line.discount_perc) / 100;
        return acc + (totalPrice - discount);
      }, 0);

      const card = document.createElement("div");
      card.className = "bg-white shadow rounded-lg p-4";

      card.innerHTML = `
        <div class="mb-2 flex flex-col sm:flex-row sm:justify-between">
          <div>
            <p class="font-semibold text-gray-700">Customer: <span class="text-gray-600">${customerInfo}</span></p>
          </div>
          <div class="text-right text-green-600 font-bold text-lg mt-2 sm:mt-0">
            ${formatNumber(total)} MMK
          </div>
        </div>
        <div class="border-t pt-2 space-y-2">
          ${sale.lines
            .map((line) => {
              const productName =
                productsMap[line.product_id]?.name ||
                `Product ${line.product_id}`;
              const totalPrice = line.price * line.qty;
              const discount = (totalPrice * line.discount_perc) / 100;
              const amount = totalPrice - discount;

              return `
              <div class="flex justify-between items-center border border-gray-300 rounded px-3 py-2">
                <div class="flex-1">
                  <p class="text-sm font-medium text-gray-800">${productName}</p>
                  <p class="text-xs text-gray-500">Qty: ${
                    line.qty
                  } × ${formatNumber(line.price)} MMK</p>
                  <p class="text-xs text-gray-500">Discount: ${
                    line.discount_perc
                  }%</p>
                </div>
                <div class="text-right font-semibold text-gray-700">
                  ${formatNumber(amount)} MMK
                </div>
              </div>
            `;
            })
            .join("")}
        </div>
      `;

      container.appendChild(card);
    });
  } catch (err) {
    console.error("Error loading sale history:", err);
    container.innerHTML =
      "<p class='text-center text-red-500'>Error loading sales history.</p>";
  }
});

function formatNumber(num) {
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}
