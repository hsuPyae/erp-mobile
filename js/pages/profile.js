// Example: Assuming the username is stored somewhere (like in localStorage)
const user = JSON.parse(localStorage.getItem("user_info"));
// Inject dynamic greeting into the profile page
document.getElementById("greeting").textContent = `Hey ${user.login} 👋`;
