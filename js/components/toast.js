export function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  if (!toast) {
    console.error("Toast container not found!");
    return;
  }

  toast.textContent = message;
  toast.className =
    "fixed top-4 right-4 px-4 py-2 rounded-lg shadow-md text-white z-50 transition-opacity duration-300";
  toast.classList.add(type === "success" ? "bg-yellow-600" : "bg-red-600");
  toast.classList.remove("hidden");

  setTimeout(() => {
    toast.classList.add("hidden");
  }, 2500);
}
