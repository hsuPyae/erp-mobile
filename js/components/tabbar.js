document.addEventListener("DOMContentLoaded", function () {
  const tabBar = document.getElementById("tab-bar");

  if (tabBar) {
    // Inject tab bar content
    tabBar.innerHTML = `
      <button class="tab-button flex flex-col items-center text-gray-600 focus:text-blue-500 active:text-blue-600 transition-transform transform active:scale-95" data-page="home">
          <span class="text-xl">🏠</span>
          <span class="text-xs">Home</span>
      </button>
      <button class="tab-button flex flex-col items-center text-gray-600 focus:text-blue-500 active:text-blue-600 transition-transform transform active:scale-95" data-page="reports">
          <span class="text-xl">📑</span>
          <span class="text-xs">Reports</span>
      </button>
      <button class="tab-button flex flex-col items-center text-gray-600 focus:text-blue-500 active:text-blue-600 transition-transform transform active:scale-95" data-page="profile">
          <span class="text-xl">👤</span>
          <span class="text-xs">Profile</span>
      </button>
      <button class="tab-button flex flex-col items-center text-gray-600 focus:text-blue-500 active:text-blue-600 transition-transform transform active:scale-95" data-page="logout">
          <span class="text-xl">🔚</span>
          <span class="text-xs">Session</span>
      </button>
    `;

    // Highlight active tab
    const currentPage = window.location.pathname
      .split("/")
      .pop()
      .replace(".html", "");
    document.querySelectorAll(".tab-button").forEach((button) => {
      if (button.getAttribute("data-page") === currentPage) {
        button.classList.add("text-blue-500", "font-bold");
      }

      // Tab click navigation
      button.addEventListener("click", function () {
        window.location.href = button.getAttribute("data-page") + ".html";
      });
    });

    // Create and insert the floating check-in button
    if (currentPage === "home") {
      const checkInBtn = document.createElement("button");
      checkInBtn.id = "checkInButton";
      checkInBtn.innerHTML = "📌 ";
      checkInBtn.title = "Check In";
      checkInBtn.className = `
      fixed
      bottom-10 left-1/2
      transform -translate-x-1/2
      bg-blue-white/40
      text-white
      rounded-full
      w-16 h-16
      flex items-center justify-center
      backdrop-blur-md
      border-t border-gray-200
      shadow-xl
      z-50
      hover:bg-blue-600
      active:scale-95
      transition-all duration-200
      `;
      document.body.appendChild(checkInBtn);
    }
  }
});
