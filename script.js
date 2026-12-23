// ============================================================================
// Skill Giant — Interactive Landing Page Logic
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  // --------------------------------------------------------------------------
  // 1. Sticky Navbar & Mobile Vertical Tray Drawer
  // --------------------------------------------------------------------------
  const siteHeader = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const trayClose = document.getElementById("trayClose");
  const navBackdrop = document.getElementById("navBackdrop");
  const navLinks = document.getElementById("navLinks");
  const navItems = document.querySelectorAll(".nav-link");
  const trayLinks = document.querySelectorAll(".mobile-tray-link");

  const updateHeader = () => {
    if (window.scrollY > 36) {
      siteHeader.classList.add("scrolled");
    } else {
      siteHeader.classList.remove("scrolled");
    }
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const setTrayOpen = (isOpen) => {
    navLinks.classList.toggle("open", isOpen);
    navBackdrop?.classList.toggle("open", isOpen);
    document.body.classList.toggle("nav-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  };

  menuToggle.addEventListener("click", () => {
    setTrayOpen(!navLinks.classList.contains("open"));
  });

  trayClose?.addEventListener("click", () => setTrayOpen(false));
  navBackdrop?.addEventListener("click", () => setTrayOpen(false));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks.classList.contains("open")) {
      setTrayOpen(false);
    }
  });

  [...navItems, ...trayLinks].forEach((link) => {
    link.addEventListener("click", () => {
      setTrayOpen(false);
    });
  });

  // Active nav link highlight on scroll
  const sections = document.querySelectorAll("main section[id]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navItems.forEach((item) => {
            item.classList.toggle("active", item.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((section) => observer.observe(section));

  // --------------------------------------------------------------------------
  // 2. Hero Background Image Switcher / Upload System
  // --------------------------------------------------------------------------
  const bgToolToggle = document.getElementById("bgToolToggle");
  const bgToolPanel = document.getElementById("bgToolPanel");
  const heroBgFile = document.getElementById("heroBgFile");
  const heroBgUrl = document.getElementById("heroBgUrl");
  const applyBgUrl = document.getElementById("applyBgUrl");
  const resetHeroBg = document.getElementById("resetHeroBg");
  const DEFAULT_HERO_BG = 'url("assets/images/hero-bg.jpg")';

  bgToolToggle.addEventListener("click", () => {
    const isHidden = bgToolPanel.hasAttribute("hidden");
    if (isHidden) {
      bgToolPanel.removeAttribute("hidden");
      bgToolToggle.setAttribute("aria-expanded", "true");
    } else {
      bgToolPanel.setAttribute("hidden", "");
      bgToolToggle.setAttribute("aria-expanded", "false");
    }
  });

  // Upload local image file
  heroBgFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === "string") {
        document.documentElement.style.setProperty("--hero-bg-image", `url("${result}")`);
      }
    };
    reader.readAsDataURL(file);
  });

  // Apply pasted image URL
  applyBgUrl.addEventListener("click", () => {
    const rawUrl = heroBgUrl.value.trim();
    if (!rawUrl) return;
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        document.documentElement.style.setProperty("--hero-bg-image", `url("${parsed.href}")`);
      }
    } catch {
      heroBgUrl.focus();
    }
  });

  // Reset to default generated image
  resetHeroBg.addEventListener("click", () => {
    document.documentElement.style.setProperty("--hero-bg-image", DEFAULT_HERO_BG);
    heroBgUrl.value = "";
    heroBgFile.value = "";
  });

  // --------------------------------------------------------------------------
  // 3. Category-Wise Course Filtering
  // --------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll(".filter-btn");
  const courseCards = document.querySelectorAll(".course-card");
  const courseCountLabel = document.getElementById("courseCountLabel");
  const categoryJumpCards = document.querySelectorAll("[data-category-jump]");
  const footerFilterLinks = document.querySelectorAll("[data-footer-filter]");

  const applyFilter = (category) => {
    filterBtns.forEach((btn) => {
      const isMatch = btn.dataset.filter === category;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    let visibleCount = 0;
    courseCards.forEach((card) => {
      const shouldShow = category === "all" || card.dataset.category === category;
      if (shouldShow) {
        card.classList.remove("is-hidden");
        card.classList.remove("is-entering");
        // Trigger reflow for crisp re-entry animation
        void card.offsetWidth;
        card.classList.add("is-entering");
        visibleCount++;
      } else {
        card.classList.add("is-hidden");
      }
    });

    courseCountLabel.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "course" : "courses"}`;
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.dataset.filter || "all");
      btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    });
  });

  // Category Filter Carousel Controls (Single-Item Spring Switcher on Mobile + Smooth Scroll on Desktop)
  const filterBar = document.getElementById("filterBar");
  const filterPrev = document.getElementById("filterPrev");
  const filterNext = document.getElementById("filterNext");
  const filterBtnArr = Array.from(filterBtns);
  const mobileMQ = window.matchMedia("(max-width: 640px)");

  if (filterBar && filterPrev && filterNext) {
    const getActiveIndex = () =>
      Math.max(
        0,
        filterBtnArr.findIndex((b) => b.classList.contains("active"))
      );

    const updateArrowState = () => {
      if (mobileMQ.matches) {
        const idx = getActiveIndex();
        filterPrev.disabled = idx <= 0;
        filterNext.disabled = idx >= filterBtnArr.length - 1;
      } else {
        const maxScroll = filterBar.scrollWidth - filterBar.clientWidth;
        filterPrev.disabled = filterBar.scrollLeft <= 2;
        filterNext.disabled = filterBar.scrollLeft >= maxScroll - 2;
      }
    };

    const stepMobileCategory = (dir) => {
      const currentIdx = getActiveIndex();
      const nextIdx = currentIdx + dir;
      if (nextIdx < 0 || nextIdx >= filterBtnArr.length) return;
      const targetBtn = filterBtnArr[nextIdx];

      applyFilter(targetBtn.dataset.filter || "all");

      // Play tactile spring animation on the newly visible category pill
      filterBtnArr.forEach((b) => b.classList.remove("spring-next", "spring-prev"));
      void targetBtn.offsetWidth;
      targetBtn.classList.add(dir > 0 ? "spring-next" : "spring-prev");
      updateArrowState();
    };

    filterPrev.addEventListener("click", () => {
      if (mobileMQ.matches) {
        stepMobileCategory(-1);
      } else {
        filterBar.scrollBy({ left: -240, behavior: "smooth" });
      }
    });

    filterNext.addEventListener("click", () => {
      if (mobileMQ.matches) {
        stepMobileCategory(1);
      } else {
        filterBar.scrollBy({ left: 240, behavior: "smooth" });
      }
    });

    // Touch swipe support on mobile single-category switcher
    let touchStartX = 0;
    filterBar.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    filterBar.addEventListener(
      "touchend",
      (e) => {
        if (!mobileMQ.matches) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 36) {
          stepMobileCategory(deltaX < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", updateArrowState);
    });

    filterBar.addEventListener("scroll", updateArrowState, { passive: true });
    window.addEventListener("resize", updateArrowState);
    mobileMQ.addEventListener?.("change", updateArrowState);
    updateArrowState();
  }

  // Clicking a category card scrolls smoothly to #courses and filters it
  categoryJumpCards.forEach((card) => {
    card.addEventListener("click", () => {
      const cat = card.dataset.categoryJump || "all";
      applyFilter(cat);
      document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  footerFilterLinks.forEach((link) => {
    link.addEventListener("click", () => {
      applyFilter(link.dataset.footerFilter || "all");
    });
  });

  // --------------------------------------------------------------------------
  // 4. Course Enroll Modal (<dialog>)
  // --------------------------------------------------------------------------
  const enrollDialog = document.getElementById("enrollDialog");
  const dialogClose = document.getElementById("dialogClose");
  const dialogTitle = document.getElementById("dialogTitle");
  const dialogMeta = document.getElementById("dialogMeta");
  const enrollForm = document.getElementById("enrollForm");
  const enrollSuccess = document.getElementById("enrollSuccess");

  document.querySelectorAll(".enroll-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".course-card");
      if (!card) return;
      dialogTitle.textContent = card.dataset.title || "Course";
      dialogMeta.innerHTML = "";
      [card.dataset.price, card.dataset.duration, card.dataset.mentor].forEach((val) => {
        if (val) {
          const span = document.createElement("span");
          span.textContent = val;
          dialogMeta.appendChild(span);
        }
      });
      enrollSuccess.hidden = true;
      enrollForm.reset();
      enrollDialog.showModal();
    });
  });

  dialogClose.addEventListener("click", () => enrollDialog.close());
  enrollDialog.addEventListener("click", (e) => {
    if (e.target === enrollDialog) enrollDialog.close();
  });

  enrollForm.addEventListener("submit", (e) => {
    e.preventDefault();
    enrollSuccess.hidden = false;
    setTimeout(() => {
      enrollDialog.close();
    }, 1800);
  });

  // --------------------------------------------------------------------------
  // 5. Contact Form Validation & Feedback
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById("contactForm");
  const formSuccess = document.getElementById("formSuccess");

  const setFieldError = (inputId, errorId, message) => {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (!input || !errorEl) return;
    if (message) {
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  };

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    formSuccess.hidden = true;

    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    let valid = true;

    if (fullName.length < 2) {
      setFieldError("fullName", "fullNameError", "Please enter your full name.");
      valid = false;
    } else {
      setFieldError("fullName", "fullNameError", "");
    }

    if (!/^[0-9+\-\s]{8,16}$/.test(phone)) {
      setFieldError("phone", "phoneError", "Please enter a valid phone number.");
      valid = false;
    } else {
      setFieldError("phone", "phoneError", "");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("email", "emailError", "Please enter a valid email address.");
      valid = false;
    } else {
      setFieldError("email", "emailError", "");
    }

    if (message.length < 6) {
      setFieldError("message", "messageError", "Please enter a short message.");
      valid = false;
    } else {
      setFieldError("message", "messageError", "");
    }

    if (!valid) return;

    formSuccess.hidden = false;
    contactForm.reset();
  });

  // --------------------------------------------------------------------------
  // 6. Newsletter Form
  // --------------------------------------------------------------------------
  const newsletterForm = document.getElementById("newsletterForm");
  const newsletterEmail = document.getElementById("newsletterEmail");
  const newsletterNote = document.getElementById("newsletterNote");

  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = newsletterEmail.value.trim();
    if (!val || !val.includes("@")) return;
    newsletterNote.textContent = "✓ Thanks for subscribing!";
    newsletterForm.reset();
  });
});
