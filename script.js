/* MD Tamim Hasan — portfolio hub behaviour.
   Project cards, category chips and counts are generated from
   window.PORTFOLIO_PROJECTS (projects.js), so the catalogue can grow
   to hundreds of entries without touching this file. */
(function () {
  "use strict";
  var projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS.slice() : [];
  var EMAIL = "mdtamimhasan4375@gmail.com";

  function $(id) { return document.getElementById(id); }
  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function showToast(message, kind) {
    var toast = $("toast");
    toast.textContent = message;
    toast.className = "toast show" + (kind ? " " + kind : "");
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
      window.setTimeout(function () { toast.hidden = true; }, 380);
    }, 4200);
  }

  /* ---------- Theme ---------- */
  $("themeToggle").addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("tamim-portfolio-theme", next); } catch (e) { /* ignore */ }
    showToast(next === "dark" ? "Dark theme on" : "Light theme on");
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $("menuBtn"), mainNav = $("mainNav");
  menuBtn.addEventListener("click", function () {
    var open = mainNav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  mainNav.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      mainNav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Scroll progress, back-to-top, scrollspy ---------- */
  var progress = $("scrollProgress"), backTop = $("backTop");
  var spyLinks = {};
  document.querySelectorAll("[data-spy]").forEach(function (link) { spyLinks[link.dataset.spy] = link; });
  var spySections = Object.keys(spyLinks).map(function (id) { return $(id); }).filter(Boolean);
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    backTop.classList.toggle("show", window.scrollY > 640);
    var current = null;
    spySections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= 150) current = section.id;
    });
    Object.keys(spyLinks).forEach(function (id) {
      spyLinks[id].classList.toggle("active", id === current);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- Reveal on scroll + counters ---------- */
  function animateCounter(el) {
    var target = parseInt(el.dataset.counter, 10);
    if (isNaN(target)) return;
    var start = null, duration = 1300;
    function step(now) {
      if (!start) start = now;
      var ratio = Math.min((now - start) / duration, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - ratio, 3))));
      if (ratio < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          entry.target.querySelectorAll("[data-counter]").forEach(animateCounter);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { revealObserver.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("visible"); });
    document.querySelectorAll("[data-counter]").forEach(animateCounter);
  }

  /* ---------- Project catalogue ---------- */
  var grid = $("projectGrid"), chipsWrap = $("filterChips"), resultCount = $("resultCount");
  var searchInput = $("projectSearch"), clearSearch = $("clearSearch"), sortSelect = $("projectSort");
  var emptyState = $("emptyState");
  var activeCategory = "All";

  // Keep every displayed project count in sync with the data.
  document.querySelectorAll("[data-count-projects]").forEach(function (el) {
    el.textContent = String(projects.length);
    if (el.classList.contains("counter")) el.dataset.counter = String(projects.length);
  });

  function categories() {
    var counts = {};
    projects.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    return Object.keys(counts).sort().map(function (name) { return { name: name, count: counts[name] }; });
  }

  function renderChips() {
    var html = '<button type="button" class="chip' + (activeCategory === "All" ? " active" : "") +
      '" data-category="All" aria-pressed="' + (activeCategory === "All") + '">All projects' +
      '<span class="chip-count">' + projects.length + "</span></button>";
    categories().forEach(function (cat) {
      var active = activeCategory === cat.name;
      html += '<button type="button" class="chip' + (active ? " active" : "") +
        '" data-category="' + escapeHtml(cat.name) + '" aria-pressed="' + active + '">' +
        escapeHtml(cat.name) + '<span class="chip-count">' + cat.count + "</span></button>";
    });
    chipsWrap.innerHTML = html;
  }

  function matches(project, query) {
    if (!query) return true;
    var haystack = [project.name, project.category, project.type, project.description]
      .concat(project.tags || []).join(" ").toLowerCase();
    return query.toLowerCase().split(/\s+/).every(function (word) { return haystack.indexOf(word) !== -1; });
  }

  function sorted(list, mode) {
    var copy = list.slice();
    if (mode === "name-asc") copy.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else if (mode === "name-desc") copy.sort(function (a, b) { return b.name.localeCompare(a.name); });
    else if (mode === "category") copy.sort(function (a, b) {
      return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
    });
    else copy.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    return copy;
  }

  function cardHtml(project, index) {
    var tags = (project.tags || []).map(function (tag) {
      return "<li>" + escapeHtml(tag) + "</li>";
    }).join("");
    return '<article class="project-card" style="animation-delay:' + Math.min(index * 70, 420) + 'ms">' +
      '<a class="project-media" href="' + escapeHtml(project.url) + '" target="_blank" rel="noopener noreferrer" aria-label="Open ' + escapeHtml(project.name) + ' live website in a new tab">' +
        '<img src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(project.imageAlt) + '" loading="lazy" width="800" height="500">' +
        '<span class="project-category">' + escapeHtml(project.category) + "</span>" +
        '<span class="project-live"><i aria-hidden="true"></i>Live</span>' +
      "</a>" +
      '<div class="project-body">' +
        "<h3>" + escapeHtml(project.name) + "</h3>" +
        '<p class="project-type">' + escapeHtml(project.type) + "</p>" +
        '<p class="project-desc">' + escapeHtml(project.description) + "</p>" +
        '<ul class="project-tags">' + tags + "</ul>" +
        '<a class="project-link" href="' + escapeHtml(project.url) + '" target="_blank" rel="noopener noreferrer">Visit live website' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        "</a>" +
      "</div></article>";
  }

  function renderProjects() {
    var query = searchInput.value.trim();
    var visible = projects.filter(function (p) {
      return (activeCategory === "All" || p.category === activeCategory) && matches(p, query);
    });
    visible = sorted(visible, sortSelect.value);
    grid.innerHTML = visible.map(cardHtml).join("");
    emptyState.hidden = visible.length !== 0;
    grid.hidden = visible.length === 0;
    resultCount.textContent = visible.length === projects.length
      ? "Showing all " + projects.length + " live projects."
      : "Showing " + visible.length + " of " + projects.length + " live projects" +
        (activeCategory !== "All" ? " in " + activeCategory : "") +
        (query ? ' matching "' + query + '"' : "") + ".";
    clearSearch.hidden = query.length === 0;
  }

  chipsWrap.addEventListener("click", function (event) {
    var chip = event.target.closest("[data-category]");
    if (!chip) return;
    activeCategory = chip.dataset.category;
    renderChips();
    renderProjects();
  });
  searchInput.addEventListener("input", renderProjects);
  sortSelect.addEventListener("change", renderProjects);
  clearSearch.addEventListener("click", function () {
    searchInput.value = "";
    renderProjects();
    searchInput.focus();
  });
  $("resetFilters").addEventListener("click", function () {
    searchInput.value = "";
    activeCategory = "All";
    sortSelect.value = "featured";
    renderChips();
    renderProjects();
  });
  renderChips();
  renderProjects();

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var button = item.querySelector(".faq-q");
    var answer = item.querySelector(".faq-a");
    button.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (other) {
        other.classList.remove("open");
        other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-a").style.maxHeight = "0px";
      });
      if (!isOpen) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });

  /* ---------- Copy email ---------- */
  $("copyEmail").addEventListener("click", function () {
    function done() { showToast("Email copied: " + EMAIL, "success"); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(done, function () {
        showToast("My email is " + EMAIL);
      });
    } else {
      showToast("My email is " + EMAIL);
    }
  });

  /* ---------- Contact form ---------- */
  var form = $("contactForm");
  var fields = {
    name: { input: $("fieldName"), error: $("errorName") },
    email: { input: $("fieldEmail"), error: $("errorEmail") },
    message: { input: $("fieldMessage"), error: $("errorMessage") }
  };
  function setError(field, message) {
    field.error.textContent = message;
    field.error.classList.toggle("show", Boolean(message));
    field.input.classList.toggle("invalid", Boolean(message));
    field.input.setAttribute("aria-invalid", String(Boolean(message)));
    return !message;
  }
  function validate() {
    var ok = true;
    ok = setError(fields.name,
      fields.name.input.value.trim().length >= 2 ? "" : "Please enter your name.") && ok;
    ok = setError(fields.email,
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.input.value.trim())
        ? "" : "Please enter a valid email address.") && ok;
    ok = setError(fields.message,
      fields.message.input.value.trim().length >= 10
        ? "" : "Please add a few details (at least 10 characters).") && ok;
    return ok;
  }
  Object.keys(fields).forEach(function (key) {
    fields[key].input.addEventListener("input", function () { setError(fields[key], ""); });
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validate()) {
      showToast("Please fix the highlighted fields and try again.", "error");
      var firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    var name = fields.name.input.value.trim();
    var email = fields.email.input.value.trim();
    var service = $("fieldService").value;
    var message = fields.message.input.value.trim();
    var subject = "Project enquiry: " + service + " — from " + name;
    var body = "Hi Tamim,\n\n" + message + "\n\n— " + name + "\nReply to: " + email +
      "\nService needed: " + service;
    showToast("Thank you, " + name.split(" ")[0] + "! Your email app is opening with the enquiry ready to send.", "success");
    window.setTimeout(function () {
      window.location.href = "mailto:" + EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
    }, 650);
  });

  $("year").textContent = String(new Date().getFullYear());
})();
