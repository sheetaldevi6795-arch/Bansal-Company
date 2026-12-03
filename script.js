/**
 * Bansal & Company — Digital vCard Scripts
 * Pure vanilla JavaScript (no frameworks or external libraries).
 */

(function () {
  "use strict";

  /* =========================================================================
     BUSINESS CONTACT DATA (used to build the downloadable .vcf contact card)
     Replace any placeholder below if your details change in the future.
     ========================================================================= */
  var BUSINESS_INFO = {
    name: "Bansal & Company",
    tagline: "Quality Timber, Plywood & Interior Solutions",
    phone: "+918920007497",
    email: "dharm6598@gmail.com",
    street: "1/4997, Timber Market, Loni Road",
    city: "Shahdara",
    state: "Delhi",
    postalCode: "110032",
    country: "India",
    timings: "Mon-Sat, 10:00 AM - 7:00 PM",
    // Optional: Replace "#" with your full website URL (e.g. "https://bansalandcompany.in")
    // Leave as "#" or "" if you do not have a website yet.
    website: "#"
  };

  /* =========================================================================
     1. SAVE CONTACT (vCard 3.0 Generator — works on Android & iPhone)
     ========================================================================= */
  var saveContactBtn = document.getElementById("saveContactBtn");
  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  /**
   * Escape commas, semicolons and backslashes per the vCard 3.0 specification.
   * @param {string} value
   * @returns {string}
   */
  function escapeVCardValue(value) {
    return String(value || "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,");
  }

  /**
   * Build a standard vCard 3.0 string using CRLF (\r\n) line endings.
   * @returns {string}
   */
  function buildVCard() {
    var lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "FN:" + escapeVCardValue(BUSINESS_INFO.name),
      "N:;" + escapeVCardValue(BUSINESS_INFO.name) + ";;;",
      "ORG:" + escapeVCardValue(BUSINESS_INFO.name),
      "TEL;TYPE=WORK,VOICE:" + BUSINESS_INFO.phone,
      "EMAIL;TYPE=WORK,INTERNET:" + BUSINESS_INFO.email,
      "ADR;TYPE=WORK:;;" +
        escapeVCardValue(BUSINESS_INFO.street) + ";" +
        escapeVCardValue(BUSINESS_INFO.city) + ";" +
        escapeVCardValue(BUSINESS_INFO.state) + ";" +
        escapeVCardValue(BUSINESS_INFO.postalCode) + ";" +
        escapeVCardValue(BUSINESS_INFO.country)
    ];

    var site = (BUSINESS_INFO.website || "").trim();
    if (site && site !== "#") {
      lines.push("URL:" + site);
    }

    lines.push(
      "NOTE:" +
        escapeVCardValue(BUSINESS_INFO.tagline) +
        " | Timings: " +
        escapeVCardValue(BUSINESS_INFO.timings)
    );
    lines.push("END:VCARD");

    return lines.join("\r\n");
  }

  /**
   * Show a brief status message at the bottom of the screen.
   * @param {string} message
   */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;

    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 3500);
  }

  /**
   * Trigger download of Bansal-and-Company.vcf across Android, iOS & Desktop.
   */
  function downloadVCard() {
    var vCardContent = buildVCard();
    var fileName = "Bansal-and-Company.vcf";
    var blob = new Blob([vCardContent], { type: "text/vcard;charset=utf-8" });
    var blobUrl = URL.createObjectURL(blob);

    var link = document.createElement("a");
    link.href = blobUrl;
    link.setAttribute("download", fileName);
    link.style.display = "none";

    if (typeof link.download === "undefined") {
      window.location.href = "data:text/vcard;charset=utf-8," + encodeURIComponent(vCardContent);
    } else {
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    setTimeout(function () {
      URL.revokeObjectURL(blobUrl);
    }, 5000);

    showToast("Contact card ready! Open Bansal-and-Company.vcf to save.");
  }

  if (saveContactBtn) {
    saveContactBtn.addEventListener("click", downloadVCard);
  }

  /* =========================================================================
     2. INTERACTIVE PRODUCT CATALOGUE FILTER
     ========================================================================= */
  function initCatalogueFilter() {
    var tabs = document.querySelectorAll(".cat-tab");
    var items = document.querySelectorAll(".catalogue-item");
    if (!tabs.length || !items.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var filter = tab.getAttribute("data-filter") || "all";

        tabs.forEach(function (btn) {
          var isSelected = btn === tab;
          btn.classList.toggle("is-active", isSelected);
          btn.setAttribute("aria-selected", isSelected ? "true" : "false");
        });

        items.forEach(function (item) {
          var category = item.getAttribute("data-category");
          var matches = filter === "all" || category === filter;
          item.hidden = !matches;
        });
      });
    });
  }

  initCatalogueFilter();

  /* =========================================================================
     3. PHOTO GALLERY LIGHTBOX (Tap to zoom, Prev/Next, Swipe & Esc support)
     ========================================================================= */
  function initGalleryLightbox() {
    var tiles = Array.prototype.slice.call(document.querySelectorAll(".gallery-tile"));
    var lightbox = document.getElementById("galleryLightbox");
    var stage = document.getElementById("lightboxStage");
    var lightboxImg = document.getElementById("lightboxImg");
    var lightboxFallback = document.getElementById("lightboxFallback");
    var captionEl = document.getElementById("lightboxCaption");
    var counterEl = document.getElementById("lightboxCounter");
    var prevBtn = document.getElementById("lightboxPrev");
    var nextBtn = document.getElementById("lightboxNext");
    var closeBtn = document.getElementById("lightboxClose");

    if (!tiles.length || !lightbox || !stage) return;

    if (lightboxImg) {
      lightboxImg.addEventListener("error", function () {
        lightboxImg.hidden = true;
        if (lightboxFallback) lightboxFallback.hidden = false;
      });
    }

    var currentIndex = 0;
    var lastFocusedEl = null;
    var touchStartX = 0;
    var swatchClasses = [
      "swatch-teakwood",
      "swatch-plywood",
      "swatch-laminates",
      "swatch-veneers",
      "swatch-doors",
      "swatch-custom"
    ];

    function renderSlide(index) {
      var total = tiles.length;
      currentIndex = (index + total) % total;

      var tile = tiles[currentIndex];
      var caption = tile.getAttribute("data-caption") || "";
      var tileImg = tile.querySelector("img.gallery-img");

      // Reset wood-swatch classes on the lightbox stage
      swatchClasses.forEach(function (cls) {
        stage.classList.remove(cls);
        if (tile.classList.contains(cls)) {
          stage.classList.add(cls);
        }
      });

      if (tileImg && tileImg.getAttribute("src")) {
        lightboxImg.src = tileImg.getAttribute("src");
        lightboxImg.alt = tileImg.getAttribute("alt") || caption;
        lightboxImg.hidden = false;
        lightboxFallback.hidden = true;
      } else {
        lightboxImg.removeAttribute("src");
        lightboxImg.hidden = true;
        lightboxFallback.hidden = false;
      }

      captionEl.textContent = caption;
      counterEl.textContent = (currentIndex + 1) + " / " + total;
    }

    function openLightbox(index) {
      lastFocusedEl = document.activeElement;
      renderSlide(index);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }

    tiles.forEach(function (tile, index) {
      tile.addEventListener("click", function () {
        openLightbox(index);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        renderSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        renderSlide(currentIndex + 1);
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", closeLightbox);
    }

    lightbox.querySelectorAll("[data-lightbox-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") renderSlide(currentIndex - 1);
      if (event.key === "ArrowRight") renderSlide(currentIndex + 1);
    });

    // Touch swipe support inside the lightbox stage
    stage.addEventListener(
      "touchstart",
      function (event) {
        if (event.changedTouches && event.changedTouches.length) {
          touchStartX = event.changedTouches[0].clientX;
        }
      },
      { passive: true }
    );

    stage.addEventListener(
      "touchend",
      function (event) {
        if (!event.changedTouches || !event.changedTouches.length) return;
        var deltaX = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 40) {
          renderSlide(deltaX > 0 ? currentIndex - 1 : currentIndex + 1);
        }
      },
      { passive: true }
    );
  }

  initGalleryLightbox();

  /* =========================================================================
     4. HIDE EMPTY SOCIAL LINKS AUTOMATICALLY
     ========================================================================= */
  function handleEmptySocialLinks() {
    var followSection = document.getElementById("follow");
    if (!followSection) return;

    var links = followSection.querySelectorAll(".social-link");
    var visibleCount = 0;

    links.forEach(function (link) {
      var rawHref = (link.getAttribute("href") || "").trim();
      if (!rawHref) {
        link.hidden = true;
        link.style.display = "none";
      } else {
        visibleCount += 1;
      }
    });

    if (visibleCount === 0) {
      followSection.hidden = true;
      var prev = followSection.previousElementSibling;
      if (prev && prev.classList.contains("plywood-divider")) {
        prev.hidden = true;
      }
    }
  }

  handleEmptySocialLinks();

  /* =========================================================================
     5. SMOOTH SCROLL REVEAL ANIMATION (IntersectionObserver)
     ========================================================================= */
  function initScrollReveal() {
    var revealItems = document.querySelectorAll(".reveal");
    if (!revealItems.length) return;

    var prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.10,
        rootMargin: "0px 0px -20px 0px"
      }
    );

    revealItems.forEach(function (el) {
      observer.observe(el);
    });
  }

  initScrollReveal();
})();
