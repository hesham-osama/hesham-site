/* بيقرا المحتوى من content/site.json (اللي بيتعدل من لوحة التحكم) وبيحطه على الصفحة.
   لو الملف مش موجود أو حصل خطأ، الصفحة بتفضل زي ما هي بالكلام المكتوب في index.html. */
(function () {
  "use strict";

  function all(sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel));
  }

  function setHtml(key, value) {
    if (!value) return;
    all('[data-cms="' + key + '"]').forEach(function (el) {
      el.innerHTML = value;
    });
  }

  function setText(key, value) {
    if (value === undefined || value === null || value === "") return;
    all('[data-cms="' + key + '"]').forEach(function (el) {
      el.textContent = value;
    });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function renderFacts(facts) {
    var list = document.querySelector('[data-cms="facts"]');
    if (!list || !Array.isArray(facts)) return;
    list.innerHTML = "";
    facts.forEach(function (fact) {
      if (fact) list.appendChild(el("li", "", fact));
    });
  }

  function renderServices(services) {
    var grid = document.querySelector('[data-cms="services_list"]');
    if (!grid || !Array.isArray(services)) return;
    grid.innerHTML = "";
    services.forEach(function (s) {
      if (!s) return;
      var card = el("article", "card" + (s.wide ? " card-wide" : ""));
      card.appendChild(el("h3", "card-title", s.title));
      card.appendChild(el("p", "card-text", s.text));
      var foot = el("div", "card-foot");
      foot.appendChild(el("span", "price", s.price));
      foot.appendChild(el("span", "meta", s.meta));
      card.appendChild(foot);
      grid.appendChild(card);
    });
  }

  function renderSamples(samples) {
    var grid = document.querySelector('[data-cms="samples_list"]');
    if (!grid || !Array.isArray(samples)) return;
    grid.innerHTML = "";
    samples.forEach(function (s) {
      if (!s || !s.image) return;
      var fig = el("figure", "work" + (s.wide ? " work-wide" : ""));
      var link = el("a");
      link.href = s.image;
      link.target = "_blank";
      var img = document.createElement("img");
      img.src = s.image;
      img.alt = s.alt || s.caption || "";
      link.appendChild(img);
      fig.appendChild(link);
      fig.appendChild(el("figcaption", "", s.caption));
      grid.appendChild(fig);
    });
  }

  function digits(value) {
    return String(value || "").replace(/[^0-9]/g, "");
  }

  function renderLinks(data) {
    var wa = digits(data.whatsapp_number);
    if (wa) {
      all('[data-cms="wa-link"]').forEach(function (a) {
        a.href = "https://wa.me/" + wa;
      });
    }
    if (data.email) {
      all('[data-cms="mail-link"]').forEach(function (a) {
        a.href = "mailto:" + data.email;
      });
    }
  }

  function apply(data) {
    if (!data) return;
    if (data.page_title) document.title = data.page_title;
    setText("eyebrow", data.eyebrow);
    setText("name", data.name);
    setText("tagline", data.tagline);
    setText("intro", data.intro);
    setText("services_label", data.services_label);
    setText("services_title", data.services_title);
    setText("samples_label", data.samples_label);
    setText("samples_title", data.samples_title);
    setText("contact_title", data.contact_title);
    setText("contact_text", data.contact_text);
    setText("wa_display", data.whatsapp_display);
    setText("email", data.email);
    setHtml("footer", data.footer);
    renderFacts(data.facts);
    renderServices(data.services);
    renderSamples(data.samples);
    renderLinks(data);
  }

  function load() {
    fetch("content/site.json", { cache: "no-store" })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(apply)
      .catch(function () { /* سيب الصفحة زي ما هي */ });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", load);
  } else {
    load();
  }
})();
