    document.addEventListener("DOMContentLoaded", () => {
        const toggle = document.getElementById("darkModeToggle");
        const isDark = localStorage.getItem("darkMode") === "true";

        if (isDark) {
            document.body.classList.add("dark");
            toggle.textContent = "Claro";
        }

        toggle.addEventListener("click", () => {
            document.body.classList.toggle("dark");
            const darkActive = document.body.classList.contains("dark");
            localStorage.setItem("darkMode", darkActive);
            toggle.textContent = darkActive ? "Claro" : "Escuro";
        });
    });