/* Attach script */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primaryNav");

  /* Header shadow after scroll */
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  if (navToggle && nav) {
    function closeNav() {
      document.body.classList.remove("nav-open");
      navToggle.setAttribute("aria-expanded", "false");
    }

    navToggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var statNumbers = document.querySelectorAll(".stat-value[data-count]");

  /* Write a value and keep the suffix that sits in <em> */
  function render(el, value) {
    var decimals = el.getAttribute("data-decimals");
    var suffix = el.querySelector("em");
    el.innerHTML =
      (decimals ? value.toFixed(parseInt(decimals, 10)) : Math.round(value).toLocaleString("en-GB")) +
      (suffix ? suffix.outerHTML : "");
  }

  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    var start = null;

    function frame(time) {
      if (start === null) start = time;
      var progress = Math.min((time - start) / 1400, 1);
      render(el, target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  /* Scroll reveal and count up */
  if (!("IntersectionObserver" in window) || reduceMotion) {
    document.querySelectorAll(".reveal").forEach(function (item) {
      item.classList.add("is-visible");
    });
    statNumbers.forEach(function (el) {
      render(el, parseFloat(el.getAttribute("data-count")));
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".reveal").forEach(function (item) {
      revealObserver.observe(item);
    });

    /* Safety net: never leave content hidden, for example after a jump down the page */
    window.setTimeout(function () {
      document.querySelectorAll(".reveal").forEach(function (item) {
        item.classList.add("is-visible");
      });
    }, 5000);

    var statObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            countUp(entry.target);
            statObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    statNumbers.forEach(function (el) {
      statObserver.observe(el);
    });
  }

  /* Footer year */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
