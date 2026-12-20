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

  /* Tell screen reader users when a link opens in a new tab */
  document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
    var note = document.createElement("span");
    note.className = "sr-only";
    note.textContent = " (opens in a new tab)";
    link.appendChild(note);
  });

  /* Copy email buttons */
  var copyButtons = document.querySelectorAll(".copy-btn[data-copy]");

  function legacyCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(field);
    return ok;
  }

  copyButtons.forEach(function (button) {
    var label = button.textContent;
    var timer = null;

    function showResult(ok) {
      button.textContent = ok ? "Copied" : "Copy failed";
      button.classList.toggle("is-copied", ok);
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        button.textContent = label;
        button.classList.remove("is-copied");
      }, 2000);
    }

    button.addEventListener("click", function () {
      var text = button.getAttribute("data-copy");
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () {
            showResult(true);
          },
          function () {
            showResult(legacyCopy(text));
          }
        );
      } else {
        showResult(legacyCopy(text));
      }
    });
  });

  /* Rolling news ticker: slide one item up at a time and loop */
  var ticker = document.querySelector("[data-news-ticker]");
  if (ticker) {
    var newsBox = ticker.closest(".news");
    var viewport = ticker.parentElement;
    var originals = Array.prototype.slice.call(ticker.children);

    if (newsBox && originals.length) {
      /* Duplicate the items once so the loop is seamless */
      originals.forEach(function (item) {
        var clone = item.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        ticker.appendChild(clone);
      });

      var items = Array.prototype.slice.call(ticker.children);
      var active = 0;
      var paused = false;
      var manualPause = false;
      var sliding = false;
      var pauseBtn = newsBox.querySelector("[data-news-pause]");

      newsBox.classList.add("is-ticking");
      items[0].classList.add("is-active");

      if (pauseBtn) {
        pauseBtn.addEventListener("click", function () {
          manualPause = !manualPause;
          pauseBtn.textContent = manualPause ? "Play" : "Pause";
          pauseBtn.setAttribute("aria-label", manualPause ? "Resume news ticker" : "Pause news ticker");
        });
      }

      function advance() {
        if (paused || manualPause || sliding || document.hidden) return;
        sliding = true;

        var prev = items[active];
        active = (active + 1) % items.length;
        var next = items[active];

        prev.classList.remove("is-active");
        prev.classList.add("is-leaving");
        next.classList.remove("is-leaving");
        next.classList.add("is-active");

        /* Move the old item back below the window once it is out of view */
        window.setTimeout(function () {
          sliding = false;
          prev.classList.add("is-resetting");
          prev.classList.remove("is-leaving");
          void prev.offsetHeight;
          prev.classList.remove("is-resetting");
        }, 750);
      }

      window.setInterval(advance, 6000);

      if (viewport) {
        viewport.addEventListener("mouseenter", function () {
          paused = true;
        });
        viewport.addEventListener("mouseleave", function () {
          paused = false;
        });
        viewport.addEventListener("focusin", function () {
          paused = true;
        });
        viewport.addEventListener("focusout", function () {
          paused = false;
        });
      }
    }
  }

  /* Focus areas: switch the description panel with the chip buttons */
  var explorer = document.querySelector("[data-focus]");
  if (explorer) {
    var focusChips = Array.prototype.slice.call(explorer.querySelectorAll('[role="tab"]'));
    var focusPanels = Array.prototype.slice.call(explorer.querySelectorAll('[role="tabpanel"]'));

    function selectFocus(index, moveFocus) {
      focusChips.forEach(function (chip, i) {
        var on = i === index;
        chip.classList.toggle("is-active", on);
        chip.setAttribute("aria-selected", String(on));
        chip.tabIndex = on ? 0 : -1;
      });
      focusPanels.forEach(function (panel, i) {
        var on = i === index;
        panel.classList.toggle("is-active", on);
        panel.hidden = !on;
      });
      if (moveFocus) focusChips[index].focus();
    }

    focusChips.forEach(function (chip, i) {
      chip.addEventListener("click", function () {
        selectFocus(i, false);
      });
      chip.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (i + 1) % focusChips.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (i - 1 + focusChips.length) % focusChips.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = focusChips.length - 1;
        if (next !== null) {
          event.preventDefault();
          selectFocus(next, true);
        }
      });
    });

    selectFocus(0, false);
  }

  /* Footer year */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
