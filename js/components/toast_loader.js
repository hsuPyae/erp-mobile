export function loadToast() {
  // Ensure toast container exists. If not, create it.
  let toastContainer = document.getElementById("toast");
  if (!toastContainer) {
    // Create and inject the toast HTML container
    toastContainer = document.createElement("div");
    toastContainer.id = "toast";
    toastContainer.classList.add(
      "hidden",
      "fixed",
      "top-4",
      "right-4",
      "px-4",
      "py-2",
      "rounded-lg",
      "shadow-md",
      "text-white",
      "z-50",
      "transition-opacity",
      "duration-300"
    );
    document.body.appendChild(toastContainer);
  }
}
