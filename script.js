document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".header");
  const navLinks = document.querySelectorAll(".nav__link");
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const navToggle = document.querySelector(".nav__toggle");
  const navList = document.querySelector(".nav__list");
  const statusEl = document.querySelector(".form__status");
  const contactForm = document.querySelector(".contact__form");
  const skillFills = document.querySelectorAll(".skill__fill");

  const headerHeight = () => header?.offsetHeight || 0;

  function scrollToHash(hash) {
    const target = document.querySelector(hash);
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const offset = window.pageYOffset + rect.top - headerHeight() - 8;

    window.scrollTo({
      top: offset,
      behavior: "smooth",
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      e.preventDefault();
      scrollToHash(href);

      // Close mobile menu after selecting a link
      if (navList.classList.contains("is-open")) {
        navList.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  // Mobile menu toggle
  if (navToggle) {
    navToggle.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Active nav highlight based on scroll position
  function setActiveNav() {
    const scrollPos = window.scrollY + headerHeight() + 40;

    let currentSectionId = sections[0]?.id;
    for (const section of sections) {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentSectionId = section.id;
      }
    }

      navLinks.forEach((navLink) => {
        const href = navLink.getAttribute("href") || "";
        const id = href.startsWith("#") ? href.slice(1) : null;
        if (id && id === currentSectionId) {
          navLink.classList.add("active");
        } else {
          navLink.classList.remove("active");
        }
      });
  }

  window.addEventListener("scroll", () => {
    setActiveNav();
  });

  const revealElements = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");

          if (entry.target.classList.contains("skills__grid")) {
            skillFills.forEach((fill) => {
              fill.classList.add("is-visible");
            });
          }
        }
      });
    }, {
      threshold: 0.2,
    });

    revealElements.forEach((el) => observer.observe(el));

    // Also trigger when page initially loads above the fold
    skillFills.forEach((fill) => {
      const parentGrid = fill.closest(".skills__grid");
      if (!parentGrid) return;
      const rect = parentGrid.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        fill.classList.add("is-visible");
      }
    });
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    skillFills.forEach((fill) => fill.classList.add("is-visible"));
  }

  if (contactForm && statusEl) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const message = String(formData.get("message") || "").trim();

      if (!name || !email || !message) {
        statusEl.textContent = "Please fill in all required fields.";
        statusEl.classList.remove("form__status--success");
        statusEl.classList.add("form__status--error");
        return;
      }

      statusEl.textContent = "Sending your message...";
      statusEl.classList.remove("form__status--error", "form__status--success");

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, email, message }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.success) {
          const errorMsg =
            data && data.error
              ? data.error
              : "Unable to send your message. Please try again.";
          statusEl.textContent = errorMsg;
          statusEl.classList.remove("form__status--success");
          statusEl.classList.add("form__status--error");
          return;
        }

        statusEl.textContent =
          data.message || "Thank you! Your message has been sent.";
        statusEl.classList.remove("form__status--error");
        statusEl.classList.add("form__status--success");

        contactForm.reset();
      } catch (error) {
        console.error("Error sending contact form:", error);
        statusEl.textContent =
          "Network error while sending your message. Please check your connection and try again.";
        statusEl.classList.remove("form__status--success");
        statusEl.classList.add("form__status--error");
      }
    });
  }

  // Ensure initial active nav and reveal on load
  setActiveNav();
});

