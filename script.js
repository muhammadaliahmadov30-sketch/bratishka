// ===== Telefonda menyuni ochish/yopish =====
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");

if (burger && navLinks) {
  burger.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

// ===== Qaysi sahifada ekanini menyuda belgilash =====
const currentPage = location.pathname.split("/").pop() || "index.html";

document.querySelectorAll(".nav-links a").forEach((link) => {
  if (link.getAttribute("href") === currentPage) {
    link.classList.add("active");
  }
});

// ===== Aloqa formasi tekshiruvi =====
const form = document.getElementById("contactForm");
const formMsg = document.getElementById("formMsg");

if (form && formMsg) {
  form.addEventListener("submit", (event) => {
    event.preventDefault(); // sahifa yangilanishining oldini olamiz

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    if (name === "" || email === "" || message === "") {
      formMsg.textContent = "Iltimos, hamma maydonni to'ldiring.";
      formMsg.style.color = "#ff8f8f";
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      formMsg.textContent = "Email manzil noto'g'ri ko'rinadi.";
      formMsg.style.color = "#ff8f8f";
      return;
    }

    formMsg.textContent = `Rahmat, ${name}! Xabaringiz yuborildi. ✅`;
    formMsg.style.color = "#22d3ee";
    form.reset();
  });
}
