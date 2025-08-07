import { dbName, dbVersion } from "../db/db_helper.js";
import { STORE } from "../../config/db_config.js";

import { showToast } from "../components/toast.js";
import { loadToast } from "../components/toast_loader.js";
loadToast(); // Initialize toast container

document.addEventListener("DOMContentLoaded", async function () {
  const productSelect = document.getElementById("product");
  const qtyInput = document.getElementById("qty");
  const priceInput = document.getElementById("price");
  const discountInput = document.getElementById("discount");
  const totalAmountSpan = document.getElementById("totalAmount");
  const addItemButton = document.getElementById("addItem");
  const salesList = document.getElementById("salesList");
  const finalTotalSpan = document.getElementById("finalTotal");
  const checkoutButton = document.querySelector(".bg-green-500"); // Checkout Button
  const saleSuccessModal = document.getElementById("saleSuccessModal");
  const closeModalButton = document.getElementById("closeModal");

  let saleItems = []; // Store added sale items
  let selectedPaymentType = "cash"; // Default payment method

  // Setup Payment Method Radio Buttons
  function setupPaymentTypeListeners() {
    const paymentRadios = document.querySelectorAll(
      'input[name="paymentType"]'
    );
    paymentRadios.forEach((radio) => {
      radio.addEventListener("change", (event) => {
        selectedPaymentType = event.target.value;
      });
    });
  }

  // Extract Customer ID from URL Query String
  const urlParams = new URLSearchParams(window.location.search);
  const customerId = urlParams.get("customer_id");
  const customerName = urlParams.get("customer_name");
  const customerPhone = urlParams.get("personal_mobile");

  const login = urlParams.get("user_login");
  console.log("Login from url", login);
  // Display Customer ID and Name in the UI
  const customerIdDisplay = document.getElementById("customerIdDisplay");
  if (customerIdDisplay && customerId) {
    customerIdDisplay.textContent = customerId;
  }

  const customerNameDisplay = document.getElementById("customerNameDisplay");
  if (customerNameDisplay && customerId) {
    customerNameDisplay.textContent = customerName;
  }

  const customerPhoneDisplay = document.getElementById("customerPhoneDisplay");
  if (customerPhoneDisplay && customerPhone) {
    customerPhoneDisplay.value = customerPhone;
  }

  const phoneInput = document.getElementById("customerPhoneDisplay");
  phoneInput.addEventListener("input", () => {
    // Remove any non-digit character
    phoneInput.value = phoneInput.value.replace(/\D/g, "");
  });

  // Load Products from IndexedDB
  async function loadProducts() {
    const name = dbName();
    const version = dbVersion();
    const dbRequest = indexedDB.open(name, version);

    dbRequest.onsuccess = function (event) {
      const db = event.target.result;
      const transaction = db.transaction([STORE.PRODUCTS], "readonly");
      const store = transaction.objectStore(STORE.PRODUCTS);

      store.getAll().onsuccess = function (e) {
        const products = e.target.result;
        productSelect.innerHTML = '<option value="">Select Product</option>';
        products.forEach((product) => {
          const option = document.createElement("option");
          option.value = product.id;
          option.textContent = product.name;
          option.dataset.price = product.list_price;
          productSelect.appendChild(option);
        });
      };
    };
  }

  // Handle Product Selection
  productSelect.addEventListener("change", function () {
    const selectedOption = productSelect.options[productSelect.selectedIndex];
    const price = selectedOption.dataset.price || 0;
    priceInput.value = price;
    updateTotal();
  });

  discountInput.addEventListener("blur", () => {
    let val = parseFloat(discountInput.value);
    if (!isNaN(val)) {
      val = Math.min(Math.max(val, 0), 100);
      discountInput.value = val.toFixed(2);
    } else {
      discountInput.value = "0.00";
    }
  });

  // Update Total Price
  function updateTotal() {
    const qty = parseInt(qtyInput.value) || 1;
    const price = parseFloat(priceInput.value) || 0;

    let discountRaw = discountInput.value;

    // Allow typing like "5." or "5.0" or "5.00"
    const discount = parseFloat(discountRaw);
    let validDiscount = isNaN(discount) ? 0 : discount;

    // Don’t forcibly overwrite user input while typing
    if (validDiscount < 0) validDiscount = 0;
    if (validDiscount > 100) validDiscount = 100;

    const total = qty * price * (1 - validDiscount / 100);
    totalAmountSpan.textContent = `Ks ${total.toFixed(2)}`;
  }

  // Handle Input Changes for Live Calculation
  [qtyInput, priceInput, discountInput].forEach((input) => {
    input.addEventListener("input", updateTotal);
  });

  // Add Sale Item to List
  addItemButton.addEventListener("click", function () {
    const selectedOption = productSelect.options[productSelect.selectedIndex];
    const productId = productSelect.value;
    const productName = selectedOption.textContent;
    const qty = parseInt(qtyInput.value) || 1;
    const price = parseFloat(priceInput.value) || 0;
    const discount = parseFloat(discountInput.value) || 0;
    const validDiscount = Math.min(Math.max(discount, 0), 100);
    const total = qty * price * (1 - validDiscount / 100);

    if (!productId) {
      showToast("Please select a product.", "error");
      return;
    }

    const saleItem = {
      productId,
      productName,
      price,
      qty,
      discount_perc: validDiscount,
    };
    saleItems.push(saleItem);
    renderSaleItems();
    resetForm();
  });

  // Render Sale Items List
  function renderSaleItems() {
    salesList.innerHTML = "";
    let finalTotal = 0;

    saleItems.forEach((item) => {
      finalTotal += item.price * item.qty * (1 - item.discount_perc / 100);
      const row = document.createElement("div");
      row.className =
        "flex justify-between bg-white p-2 border rounded items-center";

      row.innerHTML = `
                <div>
                    <p class="font-bold">${item.productName}</p>
                    <p class="text-sm text-gray-600">Qty: ${item.qty} × Ks ${
        item.price
      } - ${item.discount_perc}%</p>
                </div>
                <p class="font-bold">Ks ${(
                  item.price *
                  item.qty *
                  (1 - item.discount_perc / 100)
                ).toFixed(2)}</p>
                <button class="text-blue-500" data-id="${
                  item.productId
                }" onclick="editSaleItem(event)">🖊️</button>
                <button class="text-red-500" data-id="${
                  item.productId
                }" onclick="removeSaleItem(event)">❌</button>
            `;

      salesList.appendChild(row);
    });

    finalTotalSpan.textContent = `Ks ${finalTotal.toFixed(2)}`;
  }

  // Edit Sale Item
  window.editSaleItem = function (event) {
    const id = event.target.getAttribute("data-id");
    const item = saleItems.find((i) => i.productId === id);
    if (item) {
      productSelect.value = item.productId;
      qtyInput.value = item.qty;
      priceInput.value = item.price;
      discountInput.value = item.discount_perc;
      updateTotal();

      saleItems = saleItems.filter((i) => i.productId !== id);
      renderSaleItems();
    }
  };

  // Remove Sale Item
  window.removeSaleItem = function (event) {
    const id = event.target.getAttribute("data-id");
    saleItems = saleItems.filter((i) => i.productId !== id);
    renderSaleItems();
  };

  // Reset Form
  function resetForm() {
    productSelect.value = "";
    qtyInput.value = "1";
    priceInput.value = "";
    discountInput.value = "0";
    totalAmountSpan.textContent = "Ks 0.00";
  }

  // Generates RFC4122 version 4 compliant UUID
  function generateUUID() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
      /[xy]/g,
      function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c === "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      }
    );
  }

  // Handle Checkout and Save to IndexedDB
  checkoutButton.addEventListener("click", function () {
    if (saleItems.length === 0) {
      showToast("Please add at least one item before submit.", "error");
      return;
    }

    const tx_id = generateUUID();

    const saleTransaction = {
      login: login,
      session_id: localStorage.getItem("session_id"),
      customer_id: customerId,
      personal_mobile: customerPhoneDisplay.value,
      tx_id: tx_id,
      tx_date: new Date().toISOString().split("T")[0],
      synced: 0,
      payment_type: selectedPaymentType,
      lines: saleItems.map((item) => ({
        product_id: item.productId,
        price: item.price,
        qty: item.qty,
        discount_perc: item.discount_perc,
      })),
    };

    const name = dbName();
    const version = dbVersion();
    const dbRequest = indexedDB.open(name, version);

    dbRequest.onsuccess = function (event) {
      const db = event.target.result;
      const transaction = db.transaction([STORE.SALES], "readwrite");
      const store = transaction.objectStore(STORE.SALES);

      store.add(saleTransaction).onsuccess = function () {
        saleSuccessModal.classList.remove("hidden");
        resetForm();
        saleItems = [];
        renderSaleItems();
      };

      if ("serviceWorker" in navigator && "SyncManager" in window) {
        navigator.serviceWorker.ready.then((swReg) => {
          swReg.sync.register("sales-sync").catch(console.error);
        });
      }

      store.onerror = function () {
        alert("Error saving sale transaction.");
      };
    };
  });

  // Close Modal Event
  closeModalButton.addEventListener("click", function () {
    saleSuccessModal.classList.add("hidden");
    window.location.href = "home.html";
  });

  // Load Products on Page Load
  loadProducts();
  setupPaymentTypeListeners();
});

document.addEventListener("DOMContentLoaded", () => {
  function goBack() {
    window.location.href = "home.html";
  }
  window.goBack = goBack;
});
