(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let lang = "ar";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    lang = q || localStorage.getItem("jothor-lang") || ((navigator.language || "").slice(0, 2) === "tr" ? "tr" : "ar");
  } catch (e) {}
  if (!I18N[lang]) lang = "ar";
  let country = "USD";
  const qty = {};

  const t = (k, vars) => {
    let s = (I18N[lang] && I18N[lang][k]) ?? I18N.ar[k] ?? k;
    if (vars) for (const v in vars) s = s.split("{" + v + "}").join(vars[v]);
    return s;
  };
  const L = (o) => {
    if (!o) return { t: "", d: "", u: "" };
    const a = o.ar ?? "", x = o[lang];
    if (typeof a === "string" || typeof x === "string") return (typeof x === "string" && x.trim()) ? x : (typeof a === "string" ? a : "");
    const pick = (k) => ((x && x[k] && String(x[k]).trim()) ? x[k] : (a && a[k]) || "");
    return { t: pick("t"), d: pick("d"), u: pick("u") };
  };
  const safeUrl = (u) => {
    u = String(u ?? "").trim();
    if (!u) return "";
    if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(u)) return u;
    if (/^https:\/\//i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith("//")) return "";
    return u;
  };
  const SU = (u) => esc(safeUrl(u));
  const PLACEHOLDER = "assets/img/placeholder.jpg";
  const safe = (name, fn) => { try { fn(); } catch (e) { console.error("[jothor] " + name, e); } };
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const vSrc = (w) => SU(w.src || `assets/video/${w.v}.mp4`);
  const vPoster = (w) => SU(w.poster || `assets/poster/${w.v}.jpg`);
  const locale = () => (lang === "ar" ? "ar-EG" : lang === "tr" ? "tr-TR" : "en-US");
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const money = (n, cur = "$") => (cur === "$" ? "$" + fmt(n) : fmt(n) + " " + cur);
  const wa = (msg, num = CONFIG.whatsapp) => `https://wa.me/${String(num || "").replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
  const pageUrl = (hash = "") => location.href.split("#")[0] + hash;

  /* ---------- language ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = I18N[lang].dir;
    const mt = t("meta.title"), md = t("meta.desc");
    document.title = mt;
    const setM = (sel, v) => { const m = $(sel); if (m) m.setAttribute("content", v); };
    setM('meta[name="description"]', md); setM('meta[property="og:title"]', mt); setM('meta[property="og:description"]', md);
    $$("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    $$("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $$("[data-split]").forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.style.setProperty("--n", words.length);
      el.innerHTML = words.map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(" ");
    });
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    renderAll();
  }
  $$("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    lang = b.dataset.lang;
    try { localStorage.setItem("jothor-lang", lang); } catch (e) {}
    try { const u = new URL(location.href); lang === "ar" ? u.searchParams.delete("lang") : u.searchParams.set("lang", lang); history.replaceState(null, "", u); } catch (e) {}
    applyLang();
  }));

  /* ---------- impact slider (4 visible, auto-advancing) ---------- */
  const compact = (n) => {
    if (n >= 1e6) return (+(n / 1e6).toFixed(1)).toString() + t("u.m");
    if (n >= 1e3) return (+(n / 1e3).toFixed(1)).toString() + t("u.k");
    return String(Math.round(n));
  };
  let impIdx = 0, impTimer = null;
  const impPer = () => (innerWidth < 560 ? 2 : innerWidth < 1000 ? 3 : 4);
  function renderLedger() {
    const card = (i, k) => `<article class="imp-card" data-k="${k}"><span class="imp-no">${String(k + 1).padStart(2, "0")}</span>
      <span class="num" data-n="${i.n}">${compact(i.n)}</span><span class="lbl">${L(i)}</span><span class="imp-bar"><i></i></span></article>`;
    const all = IMPACT.map(card).join("");
    $("#ledger").innerHTML = all + IMPACT.slice(0, 4).map((x, k) => card(x, k)).join("");
    $("#impDots").innerHTML = IMPACT.map((_, k) => `<i data-k="${k}"></i>`).join("");
    impIdx = 0; placeImp(false); countVisible();
    clearInterval(impTimer);
    impTimer = setInterval(stepImp, 3200);
  }
  function placeImp(anim = true) {
    const tr = $("#ledger"); if (!tr) return; const per = impPer();
    tr.style.setProperty("--per", per);
    const w = $("#impSlider").clientWidth / per;
    const dir = I18N[lang].dir === "rtl" ? 1 : -1;
    tr.style.transition = anim ? "transform .9s cubic-bezier(.65,0,.25,1)" : "none";
    tr.style.transform = `translateX(${dir * impIdx * w}px)`;
    $$("#impDots i").forEach((d, k) => d.classList.toggle("on", k === impIdx % IMPACT.length));
  }
  function stepImp() {
    impIdx++; placeImp(true);
    setTimeout(countVisible, 350);
    if (impIdx >= IMPACT.length) setTimeout(() => { impIdx = 0; placeImp(false); }, 950);
  }
  function countVisible() {
    const per = impPer(), cards = $$("#ledger .imp-card");
    for (let j = impIdx; j < impIdx + per && j < cards.length; j++) {
      const c = cards[j]; if (c.dataset.done) continue; c.dataset.done = 1;
      const el = c.querySelector(".num"), n = +el.dataset.n, t0 = performance.now();
      c.classList.add("live");
      if (reduceM) continue;
      (function tick(now) { const p = Math.min(1, (now - t0) / 1300), e = 1 - Math.pow(1 - p, 3);
        el.textContent = compact(n * e); if (p < 1) requestAnimationFrame(tick); })(t0);
    }
  }
  const reduceM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  addEventListener("resize", () => placeImp(false));

  /* ---------- projects ---------- */
  function priceFor(p) {
    if (!p || p.price == null || p.price === "") return null;
    const c = COUNTRIES.find((x) => x.id === country);
    if (c && country !== "USD" && p.prices && p.prices[country] != null && p.prices[country] !== "") return { v: +p.prices[country] || 0, cur: c.cur, local: true };
    return { v: +p.price || 0, cur: "$", local: false };
  }
  function renderCountries() {
    $("#country").innerHTML = COUNTRIES.map((c) =>
      `<option value="${esc(c.id)}" ${c.id === country ? "selected" : ""}>${esc(c.flag)} ${esc(L(c.name))} (${esc(c.cur)})</option>`).join("");
  }
  $("#country").addEventListener("change", (e) => { country = e.target.value; renderProjects(); });

  let projFilter = "all";
  function renderProjects() {
    const list = PROJECTS.filter((p) => projFilter === "all" || p.cat === projFilter);
    $("#projGrid").innerHTML = list.map((p) => {
      const d = L(p), pr = priceFor(p), q = qty[p.id] || 1, id = esc(p.id), cat = esc(p.cat);
      const unit = esc(d.u || t("unit.share"));
      const tag = `<span class="tag tag-${cat}">${esc(t("f." + p.cat))}</span>`;
      const img = `<img src="${SU(p.img) || PLACEHOLDER}" alt="${esc(d.t)}" loading="lazy">`;
      const media = p.video && safeUrl(p.video)
        ? `<button class="p-media" data-play="${SU(p.video)}" data-title="${esc(d.t)}" aria-label="${esc(t("aria.play"))}: ${esc(d.t)}">${img}<span class="play" aria-hidden="true"></span></button>`
        : `<div class="p-media">${img}</div>`;
      const buy = pr
        ? `<div class="price"><b>${money(pr.v, pr.cur)}</b> <small>${t("perShare")} ${unit}${!pr.local && country !== "USD" ? " · " + t("orEq") : ""}</small></div>
           <div class="qty" data-id="${id}">
             <button data-d="-1" aria-label="${esc(t("aria.less"))}">−</button><output>${fmt(q)}</output><button data-d="1" aria-label="${esc(t("aria.more"))}">+</button>
             <span class="sum">${t("total")}: <b>${money(pr.v * q, pr.cur)}</b></span>
           </div>`
        : `<label class="open-amt"><span>${t("anyAmount")}</span><input type="number" min="1" inputmode="decimal" placeholder="$" data-amt="${id}" value="${esc(qty["amt_" + p.id] || "")}" aria-label="${esc(t("anyAmount"))}"></label>`;
      return `<article class="p-card ${p.cat === "urgent" ? "is-urgent" : ""}" id="p-${id}">
        ${media}
        <div class="p-body">${tag}<h3>${esc(d.t)}</h3><p>${esc(d.d)}</p>${buy}
          <div class="p-ctas"><a class="btn btn-red" href="#" data-wa-project="${id}">${t("contribute")}</a>
          <button class="icon-btn" data-share="p-${id}" aria-label="${esc(t("share"))}">${shareIcon}</button></div>
        </div></article>`;
    }).join("");
    $("#projGrid").scrollLeft = 0; updateProg();
  }
  document.addEventListener("error", (e) => {
    const im = e.target;
    if (im && im.tagName === "IMG" && !im.dataset.fb && im.closest(".p-media")) { im.dataset.fb = 1; im.src = PLACEHOLDER; }
  }, true);
  const shareIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1Z"/></svg>`;

  $("#projFilters").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    projFilter = b.dataset.f;
    $$("#projFilters button").forEach((x) => x.classList.toggle("on", x === b));
    renderProjects();
  });
  $("#projGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".qty button"); if (!b) return;
    const id = b.parentElement.dataset.id;
    qty[id] = Math.max(1, Math.min(999, (qty[id] || 1) + +b.dataset.d));
    const p = PROJECTS.find((x) => x.id === id), pr = priceFor(p); if (!pr) return;
    b.parentElement.querySelector("output").textContent = fmt(qty[id]);
    b.parentElement.querySelector(".sum b").textContent = money(pr.v * qty[id], pr.cur);
  });
  $("#projGrid").addEventListener("input", (e) => {
    if (e.target.dataset.amt) qty["amt_" + e.target.dataset.amt] = e.target.value;
  });

  function projectMessage(id) {
    const p = PROJECTS.find((x) => x.id === id); if (!p) return t("wa.general");
    const d = L(p), pr = priceFor(p);
    if (pr) {
      const q = qty[id] || 1;
      return t("wa.project", { p: d.t, q: fmt(q), u: d.u || t("unit.share"), price: money(pr.v, pr.cur), total: money(pr.v * q, pr.cur) });
    }
    const amt = +qty["amt_" + id];
    return amt > 0 ? t("wa.open", { p: d.t, total: money(amt) }) : t("wa.openNo", { p: d.t });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-wa-project]"); if (!a) return;
    a.href = wa(projectMessage(a.dataset.waProject)); a.target = "_blank"; a.rel = "noopener";
  });

  /* ---------- wells ---------- */
  function renderWells() {
    $("#wellLine").innerHTML = WELLS.map((w) => {
      const name = esc((w[lang] && String(w[lang]).trim()) || w.ar || "");
      const st = esc(String(w.status || "").replace(/[^\w-]/g, ""));
      return `<li class="w-${st}">
      <span class="w-dot" aria-hidden="true"></span>
      <div><b>${name}</b></div>
      <span class="w-st">${esc(t("st." + st))}</span>
      ${w.video && safeUrl(w.video) ? `<button class="w-play" data-play="${SU(w.video)}" data-title="${name}" aria-label="${esc(t("aria.play"))}: ${name}">▶</button>` : ""}
    </li>`; }).join("");
    wellCache = null;
  }

  /* ---------- hero: live urgent campaign card (from the admin data) ---------- */
  function renderHeroUrgent() {
    const el = $("#heroUrgent"); if (!el) return;
    const p = PROJECTS.find((x) => x.cat === "urgent"); if (!p) { el.hidden = true; return; }
    const d = L(p), pr = priceFor(p);
    el.href = "#p-" + p.id; el.hidden = false;
    el.innerHTML = `<span class="u-top"><span class="pulse" aria-hidden="true"></span>${esc(t("f.urgent"))}</span>
      <b>${esc(d.t)}</b>${pr ? `<span class="u-price">${esc(pr.cur === "$" ? "$" + fmt(pr.v) : fmt(pr.v) + " " + pr.cur)} · ${esc(t("perShare"))} ${esc(d.u || t("unit.share"))}</span>` : ""}
      <span class="u-go">${esc(t("contribute"))}</span>`;
  }

  /* ---------- works: grouped rows for "all", paged grid per category ---------- */
  let workTag = "all", workShown = 12;
  const PAGE = 12, ROW_MAX = 10;
  const workCard = (w, i, anim = true) => {
    const title = w[lang] || w.ar || "";
    return `<button class="w-card" style="${anim ? `--i:${i}` : "animation:none"}" data-play="${vSrc(w)}" data-title="${esc(title)}" data-id="${esc(w.v)}" aria-label="${esc(t("aria.play"))}: ${esc(title)}">
        <img src="${vPoster(w)}" alt="${esc(title)}" loading="lazy"><span class="play" aria-hidden="true"></span>
        <span class="w-cap">${esc(title)}</span></button>`;
  };
  function renderWorks(prevShown = 0) {
    const count = {};
    WORKS.forEach((w) => { const g = w.tag || "other"; count[g] = (count[g] || 0) + 1; });
    const tags = Object.keys(count).sort((a, b) => count[b] - count[a]);
    const label = (g) => { const l = t("t." + g); return l === "t." + g ? g : l; };
    $("#workFilters").innerHTML = ["all", ...tags].map((g) =>
      `<button class="${g === workTag ? "on" : ""}" data-t="${esc(g)}">${esc(label(g))}<small>${fmt(g === "all" ? WORKS.length : count[g])}</small></button>`).join("");

    const grid = $("#workGrid");
    if (workTag === "all" && tags.length > 1) {
      grid.className = "w-rows";
      grid.innerHTML = tags.map((g) => {
        const list = WORKS.filter((w) => (w.tag || "other") === g);
        return `<section class="w-row">
          <div class="w-row-head"><h3>${esc(label(g))} <small>${fmt(list.length)}</small></h3>
            ${list.length > 3 ? `<button class="w-seeall" data-t="${esc(g)}">${esc(t("works.all"))}</button>` : ""}</div>
          <div class="w-strip">${list.slice(0, ROW_MAX).map((w, i) => workCard(w, i)).join("")}
            ${list.length > ROW_MAX ? `<button class="w-card w-tail" data-t="${esc(g)}"><b>+${fmt(list.length - ROW_MAX)}</b><span>${esc(t("works.all"))}</span></button>` : ""}</div>
        </section>`;
      }).join("");
      return;
    }
    const list = WORKS.filter((w) => workTag === "all" || (w.tag || "other") === workTag);
    grid.className = "work-grid";
    grid.innerHTML = list.slice(0, workShown).map((w, i) => workCard(w, i - prevShown, i >= prevShown)).join("");
    const left = list.length - workShown;
    $("#workMore").innerHTML = left > 0
      ? `<button class="btn btn-line w-loadmore">${esc(t("works.more"))} <small>${esc(t("works.left", { n: fmt(left) }))}</small></button>` : "";
  }
  const setWorkTag = (g) => {
    workTag = g; workShown = PAGE; $("#workMore").innerHTML = ""; renderWorks();
    const top = $("#works").getBoundingClientRect().top;
    if (top < 0) $("#works").scrollIntoView({ behavior: "smooth" });
  };
  $("#workFilters").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (b) setWorkTag(b.dataset.t);
  });
  $("#workGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".w-seeall, .w-tail"); if (!b) return;
    e.stopPropagation(); setWorkTag(b.dataset.t);
  }, true);
  $("#workMore").addEventListener("click", (e) => {
    if (!e.target.closest(".w-loadmore")) return;
    const prev = workShown; workShown += PAGE; renderWorks(prev);
  });

  /* ---------- video modal ---------- */
  const vm = $("#videoModal"), mv = $("#modalVideo");
  let currentVideoId = "";
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-play]"); if (!b) return;
    const src = safeUrl(b.dataset.play); if (!src) return;
    mv.src = src; $("#modalTitle").textContent = b.dataset.title || "";
    currentVideoId = b.dataset.id || "";
    vm.showModal(); mv.play().catch(() => {});
  });
  vm.addEventListener("close", () => { mv.pause(); mv.removeAttribute("src"); mv.load(); });
  $("#modalShare").addEventListener("click", () => openShare(currentVideoId ? "#v=" + currentVideoId : "#works", $("#modalTitle").textContent));
  $$("dialog").forEach((d) => {
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  });

  /* ---------- share ---------- */
  function openShare(hash, title) {
    const url = pageUrl(hash);
    const text = (title ? title + " — " : "") + t("org");
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      navigator.share({ title: text, text, url }).catch(() => {});
      return;
    }
    const enc = encodeURIComponent, full = text + "\n" + url;
    $("#shareRow").innerHTML = `
      <a class="sh sh-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${enc(full)}">WhatsApp</a>
      <a class="sh sh-fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${enc(url)}">Facebook</a>
      <a class="sh sh-x" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}">X</a>
      <a class="sh sh-tg" target="_blank" rel="noopener" href="https://t.me/share/url?url=${enc(url)}&text=${enc(text)}">Telegram</a>
      <button class="sh sh-copy" type="button">${t("share.copy")}</button>`;
    $(".sh-copy").onclick = (e) => {
      navigator.clipboard?.writeText(url).then(() => (e.target.textContent = t("share.copied")));
    };
    $("#shareModal").showModal();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-share]"); if (!b) return;
    const id = b.dataset.share, card = document.getElementById(id);
    openShare("#" + id, card?.querySelector("h2,h3")?.textContent || "");
  });

  /* ---------- zakat ---------- */
  const zf = $("#zakatForm");
  zf.gp.value = CONFIG.goldPricePerGram; zf.sp.value = CONFIG.silverPricePerGram;
  let zakatDue = 0;
  function calcZakat() {
    const v = (n) => Math.max(0, parseFloat(zf[n].value) || 0);
    const gp = v("gp"), sp = v("sp");
    const wealth = Math.max(0, v("cash") + v("gold") * gp + v("silver") * sp + v("trade") + v("owed") - v("debts"));
    const nisab = 85 * gp;
    $("#zWealth").textContent = money(wealth);
    $("#zNisab").textContent = money(nisab);
    zakatDue = wealth >= nisab && nisab > 0 ? wealth * 0.025 : 0;
    $("#zDue").textContent = "$" + zakatDue.toLocaleString("en-US", { maximumFractionDigits: 2 });
    const zp = PROJECTS.find((p) => p.id === "zakat"), share = +(zp && zp.price) || 50;
    if (wealth === 0) $("#zMsg").textContent = "";
    else if (zakatDue === 0) $("#zMsg").textContent = t("z.below");
    else $("#zMsg").textContent = t("z.shares", { n: fmt(Math.max(1, zakatDue / share)) });
    $("#zResult").classList.toggle("has-due", zakatDue > 0);
  }
  zf.addEventListener("input", calcZakat);
  ["#zakatForm", "#giftForm"].forEach((f) => $(f)?.addEventListener("submit", (e) => e.preventDefault()));
  $("#zPay").addEventListener("click", (e) => {
    const msg = zakatDue > 0 ? t("wa.zakat", { total: "$" + zakatDue.toLocaleString("en-US", { maximumFractionDigits: 2 }) }) : projectMessage("zakat");
    Object.assign(e.currentTarget, { href: wa(msg), target: "_blank", rel: "noopener" });
  });

  /* ---------- gift card ---------- */
  const gf = $("#giftForm"), cv = $("#giftCanvas"), cx = cv.getContext("2d");
  const logoImg = new Image(); logoImg.src = "assets/img/logo.png";
  function renderGiftProjects() {
    const cur = gf.project.value;
    gf.project.innerHTML = PROJECTS.map((p) => `<option value="${esc(p.id)}">${esc(L(p).t)}</option>`).join("");
    if (cur && PROJECTS.some((p) => p.id === cur)) gf.project.value = cur;
  }
  function wrap(text, x, y, maxW, lh) {
    const words = text.split(" "); let line = "", lines = [];
    for (const w of words) { const test = line ? line + " " + w : w; if (cx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }
    lines.push(line); lines.forEach((l, i) => cx.fillText(l, x, y + i * lh)); return lines.length;
  }
  async function drawGift() {
    try { await document.fonts.load("700 60px Alexandria"); await document.fonts.load("600 40px 'IBM Plex Sans Arabic'"); } catch (e) {}
    const W = cv.width, H = cv.height, mem = gf.kind.value === "memorial";
    const rtl = I18N[lang].dir === "rtl";
    cx.direction = rtl ? "rtl" : "ltr";
    cx.fillStyle = mem ? "#0E2A1E" : "#F7F4EC"; cx.fillRect(0, 0, W, H);
    cx.strokeStyle = "#C9A35B"; cx.lineWidth = 3; cx.strokeRect(36, 36, W - 72, H - 72);
    // brush band
    cx.fillStyle = mem ? "#14382A" : "#0E2A1E";
    cx.beginPath(); cx.moveTo(0, 820); cx.bezierCurveTo(300, 760, 700, 900, W, 800); cx.lineTo(W, H); cx.lineTo(0, H); cx.fill();
    cx.fillStyle = "#C9A35B"; cx.fillRect(W / 2 - 80, 1240, 160, 4);
    // logo
    if (logoImg.complete) {
      cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(W / 2, 230, 150, 0, Math.PI * 2); cx.fill();
      if (!logoImg.naturalHeight) return; const s = 230 / logoImg.height; cx.drawImage(logoImg, W / 2 - logoImg.width * s / 2, 115, logoImg.width * s, 230);
    }
    cx.textAlign = "center";
    cx.fillStyle = mem ? "#C9D8CB" : "#4A5A50"; cx.font = "600 46px 'IBM Plex Sans Arabic'";
    cx.fillText(mem ? t("g.cardMem") : t("g.cardGift"), W / 2, 500);
    cx.fillStyle = mem ? "#E6CD92" : "#0E2A1E"; cx.font = "700 104px Alexandria, 'IBM Plex Sans Arabic'";
    wrap(gf.to.value || "…", W / 2, 640, W - 160, 120);
    cx.fillStyle = "#E6CD92"; cx.font = "600 44px 'IBM Plex Sans Arabic'";
    const proj = L(PROJECTS.find((p) => p.id === gf.project.value) || PROJECTS[0]).t || "";
    cx.fillText(t("g.cardIn") + ": " + proj, W / 2, 990);
    if (gf.from.value) { cx.font = "400 40px 'IBM Plex Sans Arabic'"; cx.fillStyle = "#C9D8CB"; cx.fillText(t("g.cardFrom") + ": " + gf.from.value, W / 2, 1070); }
    cx.font = "400 36px Amiri"; cx.fillStyle = "#E8E2CF";
    cx.fillText("«واللهُ في عونِ العبدِ ما كان العبدُ في عونِ أخيه»", W / 2, 1180);
    cx.font = "700 34px 'IBM Plex Sans Arabic'"; cx.fillStyle = "#fff"; cx.fillText(t("org"), W / 2, 1300);
    $("#gDownload").href = cv.toDataURL("image/png");
  }
  logoImg.onload = drawGift;
  gf.addEventListener("input", drawGift);
  $("#gMake").addEventListener("click", () => { drawGift(); cv.scrollIntoView({ behavior: "smooth", block: "center" }); });
  $("#gSend").addEventListener("click", (e) => {
    const proj = L(PROJECTS.find((p) => p.id === gf.project.value) || PROJECTS[0]).t || "";
    const msg = t("wa.gift", { kind: gf.kind.value === "memorial" ? t("wa.giftM") : t("wa.giftG"), to: gf.to.value || "—", p: proj, from: gf.from.value || "—" });
    Object.assign(e.currentTarget, { href: wa(msg), target: "_blank", rel: "noopener" });
  });
  $("#gShare").addEventListener("click", () => {
    cv.toBlob((b) => {
      const file = new File([b], "jothor-gift.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: t("org") }).catch(() => {});
      else openShare("#gift", t("gift.title"));
    });
  });

  /* ---------- posters, contact ---------- */
  function renderPosters() {
    const one = POSTERS.map((p) => `<img src="${/[\/.]/.test(p) ? SU(p) : `assets/img/${esc(p)}.jpg`}" alt="${esc(t("posters.alt"))}" width="288" height="360" loading="lazy" decoding="async">`).join("");
    $("#posterStrip").innerHTML = one + one;
  }
  function renderTicker() {
    const live = window.JOTHOR_TICKER && (window.JOTHOR_TICKER[lang] || window.JOTHOR_TICKER.ar);
    const items = ((live && live.length ? live : null) || I18N[lang].ticker || I18N.ar.ticker).map((x) => `<span class="t-item"><i aria-hidden="true">✦</i>${esc(x)}</span>`).join("");
    $("#tickerMove").innerHTML = `<div class="t-run">${items}</div><div class="t-run" aria-hidden="true">${items}</div>`;
  }
  function renderContact() {
    $("#contactList").innerHTML = `
      <li><span>${t("contact.wa")}</span><a href="${wa(t("wa.general"))}" target="_blank" rel="noopener" dir="ltr">+970 597 127 081</a></li>
      <li><span>${t("contact.wa")}</span><a href="${wa(t("wa.general"), CONFIG.whatsapp2)}" target="_blank" rel="noopener" dir="ltr">+970 566 135 123</a></li>
      <li><span>${t("contact.mail")}</span><a href="mailto:${esc(CONFIG.email)}" dir="ltr">${esc(CONFIG.email)}</a></li>
      ${safeUrl(CONFIG.facebook) ? `<li><span>Facebook</span><a href="${SU(CONFIG.facebook)}" target="_blank" rel="noopener">${t("org")}</a></li>` : ""}
      ${safeUrl(CONFIG.instagram) ? `<li><span>Instagram</span><a href="${SU(CONFIG.instagram)}" target="_blank" rel="noopener" dir="ltr">@${esc(String(CONFIG.instagram).replace(/\/$/, "").split("/").pop())}</a></li>` : ""}
      ${safeUrl(CONFIG.x) ? `<li><span>X</span><a href="${SU(CONFIG.x)}" target="_blank" rel="noopener" dir="ltr">@${esc(CONFIG.x.replace(/\/$/, "").split("/").pop())}</a></li>` : ""}
      <li><span>📍</span><span>${t("contact.loc")}</span></li>`;
    $("#waFloat").href = wa(t("wa.general"));
    $("#waBig").href = wa(t("wa.general"));
    const u = $("#usdt");
    if (CONFIG.showUSDT) { u.hidden = false; u.innerHTML = `${esc(t("usdt"))}: <code dir="ltr">${esc(CONFIG.usdt)}</code>`; }
  }

  function renderAll() {
    [["ticker", renderTicker], ["countries", renderCountries], ["projects", renderProjects], ["wells", renderWells],
     ["works", renderWorks], ["gift-projects", renderGiftProjects], ["posters", renderPosters], ["contact", renderContact],
     ["hero-urgent", renderHeroUrgent], ["zakat", calcZakat], ["gift", drawGift], ["gallery", renderGallery3d]].forEach(([n, f]) => safe(n, f));
    kick();
  }

  /* ---------- header / menu ---------- */
  const mb = $(".menu-btn");
  mb.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    mb.setAttribute("aria-expanded", open);
  });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => { document.body.classList.remove("nav-open"); mb.setAttribute("aria-expanded", false); }));
  const onScroll = () => {
    document.body.classList.toggle("scrolled", scrollY > 60);
    document.body.classList.toggle("show-top", scrollY > 900);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- slider ---------- */
  const sl = $("#projGrid");
  function updateProg() {
    const max = sl.scrollWidth - sl.clientWidth;
    const pos = Math.abs(sl.scrollLeft);
    $("#projProg").style.width = (max > 0 ? Math.max(12, (pos / max) * 100) : 100) + "%";
  }
  sl.addEventListener("scroll", updateProg, { passive: true });
  addEventListener("resize", updateProg);
  $$(".arrows .arrow").forEach((b) => b.addEventListener("click", () => {
    const card = sl.querySelector(".p-card"); const step = card ? card.offsetWidth + 22 : 320;
    const rtl = getComputedStyle(sl).direction === "rtl";
    // "next" moves in reading direction
    sl.scrollBy({ left: +b.dataset.dir * step * (rtl ? -1 : 1), behavior: "smooth" });
  }));
  // drag to scroll (mouse)
  let drag = null;
  sl.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.target.closest("button,a,input,select")) return;
    drag = { x: e.clientX, left: sl.scrollLeft, moved: false }; sl.classList.add("dragging");
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return; const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 4) drag.moved = true; sl.scrollLeft = drag.left - dx;
  });
  addEventListener("pointerup", () => { if (drag) { sl.classList.remove("dragging"); drag = null; } });

  /* ---------- autoplay: card by card, pauses when the visitor interacts ---------- */
  (() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let paused = false, visible = false, timer = null;
    const step = () => {
      if (paused || !visible || document.hidden || drag) return;
      const card = sl.querySelector(".p-card"); if (!card) return;
      const max = sl.scrollWidth - sl.clientWidth; if (max <= 5) return;
      const rtl = getComputedStyle(sl).direction === "rtl";
      if (Math.abs(sl.scrollLeft) >= max - 5) sl.scrollTo({ left: 0, behavior: "smooth" });
      else sl.scrollBy({ left: (card.offsetWidth + 22) * (rtl ? -1 : 1), behavior: "smooth" });
    };
    const start = () => { clearInterval(timer); timer = setInterval(step, 4500); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.35 }).observe(sl);
    sl.addEventListener("pointerenter", () => (paused = true));
    sl.addEventListener("pointerleave", () => { paused = false; start(); });
    sl.addEventListener("focusin", () => (paused = true));
    sl.addEventListener("focusout", () => { paused = false; start(); });
    sl.addEventListener("touchstart", () => { paused = true; clearTimeout(sl._t); sl._t = setTimeout(() => { paused = false; start(); }, 8000); }, { passive: true });
    $$(".arrows .arrow").forEach((b) => b.addEventListener("click", start));
    start();
  })();

  /* ---------- reveal on scroll ---------- */
  const rio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => rio.observe(el));

  const reduce0 = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* ---------- splash ---------- */
  const root = document.documentElement;
  function endSplash() {
    if (root.classList.contains("intro-done")) return;
    root.classList.add("intro-done");
    try { sessionStorage.setItem("jothor-intro", "1"); } catch (e) {}
    setTimeout(() => $("#splash")?.remove(), 900);
  }
  if (root.classList.contains("no-intro") || matchMedia("(prefers-reduced-motion: reduce)").matches) { root.classList.add("intro-done"); $("#splash")?.remove(); }
  else { setTimeout(endSplash, 2900); $("#splashSkip").addEventListener("click", endSplash); $("#splash").addEventListener("click", endSplash); }
  (() => {
    const hv = $(".hero-video"); if (!hv) return;
    const save = navigator.connection && navigator.connection.saveData;
    if (reduce0 || save || innerWidth < 768) { hv.removeAttribute("autoplay"); hv.pause(); return; }
    if (hv.poster.includes("hero-m.webp")) hv.poster = "/assets/poster/hero.jpg";
    hv.querySelectorAll("source[data-src]").forEach((s) => (s.src = s.dataset.src));
    hv.load(); hv.play().catch(() => {});
  })();
  $("#yr").textContent = new Date().getFullYear();

  /* ================= SMOOTH SCROLL (desktop) ================= */
  let smoothOn = false;
  (() => {
    if (!matchMedia("(pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    smoothOn = true;
    document.documentElement.classList.add("smooth-scroll");
    let target = scrollY, cur = scrollY, anim = false;
    const max = () => document.documentElement.scrollHeight - innerHeight;
    const loop = () => {
      cur += (target - cur) * 0.1;
      if (Math.abs(target - cur) < 0.5) { cur = target; anim = false; }
      window.scrollTo({ top: cur, behavior: "instant" });
      if (anim) requestAnimationFrame(loop);
    };
    const go = (y) => { target = Math.max(0, Math.min(max(), y)); if (!anim) { anim = true; cur = scrollY; requestAnimationFrame(loop); } };
    addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const el = e.target instanceof Element ? e.target : null;
      if (el && el.closest("dialog[open], textarea, select, [data-native-scroll]")) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      go((anim ? target : scrollY) + dy);
    }, { passive: false });
    /* keyboard, scrollbar, find-in-page: follow the real position */
    addEventListener("scroll", () => { if (!anim) target = cur = scrollY; }, { passive: true });
    /* in-page links glide too */
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute("href").length < 2) return;
      const dest = document.querySelector(a.getAttribute("href")); if (!dest) return;
      e.preventDefault();
      go(dest.getBoundingClientRect().top + scrollY - 84);
      history.replaceState(null, "", a.getAttribute("href"));
    });
    window.JOTHOR_SCROLL_TO = go;
  })();

  /* ================= CINEMATIC LAYER ================= */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrubs = $$("[data-scrub]").map((el) => ({ el, p: 0, t: 0 }));
  /* all layout reads happen here, before any style writes in the frame (no forced reflow) */
  let wellRect = null;
  function measure() {
    const vh = innerHeight;
    scrubs.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      const span = Math.max(1, r.height - vh);
      s.t = Math.min(1, Math.max(0, -r.top / span));
      s.vis = r.bottom > -100 && r.top < vh + 100;
    });
    if (!wellCache) wellCache = cacheWells();
    wellRect = wellCache ? wellCache.wl.getBoundingClientRect() : null;
  }
  let running = false, wellCache = null, cineOn = false;
  function cacheWells() {
    const wl = $("#wellLine"); if (!wl) return null;
    const items = $$("li", wl), H = wl.offsetHeight || 1;
    return { wl, items: items.map((li) => ({ li, at: (li.offsetTop + li.offsetHeight / 2) / H })) };
  }
  function kick() { if (!running && !document.hidden) { running = true; requestAnimationFrame(frame); } }
  function frame() {
    measure();
    let moving = false;
    scrubs.forEach((s) => {
      const d = s.t - s.p;
      s.p = reduce || smoothOn ? s.t : s.p + d * 0.18;
      if (Math.abs(d) > 0.0005) moving = true;
      const v = s.p.toFixed(4);
      if (s.vis && s.last !== v) {
        s.last = v;
        s.el.style.setProperty("--p", v);
        if (s.el.id === "gallery") updateGallery(s.p);
        if (s.words || s.el.classList.contains("statement")) {
          s.words = s.words && s.words[0] && s.words[0].isConnected ? s.words : $$(".st-text .w", s.el);
          const lit = Math.floor(s.p * s.words.length * 1.3);
          if (lit !== s.lit) { s.lit = lit; s.words.forEach((w, i) => w.classList.toggle("on", i < lit)); }
        }
      }
    });
    if (wellCache && wellRect) {
      const { wl, items } = wellCache, r = wellRect;
      if (r.bottom > -200 && r.top < innerHeight + 200) {
        const wp = Math.min(1, Math.max(0, (innerHeight * 0.72 - r.top) / (r.height || 1)));
        wl.parentElement.style.setProperty("--wp", wp.toFixed(4));
        items.forEach((x) => x.li.classList.toggle("lit", x.at <= wp + 0.01));
      }
    }
    if (moving && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", () => { wellCache = null; kick(); }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });

  /* 3D floating gallery */
  const G3 = [
    [-30, -20, 0], [28, 18, -340], [-24, 22, -680], [30, -22, -1020], [-32, 4, -1360], [26, 2, -1700],
    [-20, -24, -2040], [22, 24, -2380], [-28, 18, -2720], [30, -14, -3060]
  ];
  let g3Cards = [];
  function renderGallery3d() {
    const st = $("#g3Stage"); if (!st || !WORKS.length) return;
    st.innerHTML = G3.map((pos, i) => {
      const w = WORKS[i % WORKS.length], title = w[lang] || w.ar || "";
      return `<button class="g3-card" data-play="${vSrc(w)}" data-title="${esc(title)}" data-id="${esc(w.v)}" aria-label="${esc(t("aria.play"))}: ${esc(title)}">
        <img src="${vPoster(w)}" alt="${esc(title)}" loading="lazy"><span class="play" aria-hidden="true"></span><span class="g3-cap">${esc(title)}</span></button>`;
    }).join("");
    g3Cards = $$(".g3-card", st);
    updateGallery(scrubs.find((s) => s.el.id === "gallery")?.p || 0);
  }
  function updateGallery(p) {
    if (!g3Cards.length) return;
    const cam = p * 3500 - 150;
    const narrow = innerWidth < 700;
    g3Cards.forEach((c, i) => {
      const [x, y, z] = G3[i];
      const zz = z + cam;
      const op = zz > 380 ? Math.max(0, 1 - (zz - 380) / 220) : zz < -1200 ? Math.max(0, 1 + (zz + 1200) / 500) : 1;
      c.style.transform = `translate(-50%,-50%) translate3d(${x * (narrow ? 0.9 : 1)}vw, ${y}vh, ${zz}px)`;
      c.style.opacity = op.toFixed(3);
      c.style.pointerEvents = op > 0.4 ? "auto" : "none";
    });
  }

  /* light streams in the hero */
  function streams() {
    const cv = $("#streams"); if (!cv || reduce) return;
    const ctx = cv.getContext("2d");
    const small = innerWidth < 700;
    let W, H, dpr = 1, t = 0, visible = true, skip = false;
    const N = small ? 12 : 28;
    const lines = Array.from({ length: N }, (_, i) => ({
      o: Math.random() * Math.PI * 2, a: 40 + Math.random() * 90, s: 0.4 + Math.random() * 0.8,
      y: 0.25 + Math.random() * 0.5, gold: i % 3 !== 0, w: 0.6 + Math.random() * 1.2
    }));
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener("resize", () => { clearTimeout(cv._r); cv._r = setTimeout(size, 150); }, { passive: true });
    new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(cv);
    (function draw() {
      requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      if ((skip = !skip)) return; /* 30fps is plenty for soft light lines */
      t += 0.012;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const l of lines) {
        ctx.beginPath();
        for (let x = -20; x <= W + 20; x += small ? 28 : 22) {
          const k = x / W;
          const y = H * l.y + Math.sin(k * 5 + t * l.s * 3 + l.o) * l.a * Math.sin(k * Math.PI) + Math.cos(k * 2 + t) * 20;
          x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = l.gold ? "rgba(214,178,104,.16)" : "rgba(59,170,78,.14)";
        ctx.lineWidth = l.w; ctx.stroke();
      }
      // drifting sparks
      for (let i = 0; i < (small ? 16 : 30); i++) {
        const x = ((i * 97 + t * 60 * (1 + (i % 5))) % (W + 40)) - 20;
        const y = H * 0.5 + Math.sin(i + t * 2) * H * 0.3;
        ctx.fillStyle = i % 4 ? "rgba(230,205,146,.55)" : "rgba(59,170,78,.5)";
        ctx.fillRect(x, y, 1.6, 1.6);
      }
      ctx.globalCompositeOperation = "source-over";
    })();
  }

  /* cursor glow (desktop) */
  if (matchMedia("(pointer:fine)").matches && !reduce) {
    const cg = $("#cursorGlow");
    let mx = innerWidth / 2, my = innerHeight / 2, cx2 = mx, cy2 = my;
    let gl = false;
    const loop = () => { cx2 += (mx - cx2) * 0.12; cy2 += (my - cy2) * 0.12; cg.style.transform = `translate(${cx2}px,${cy2}px)`;
      if (Math.abs(mx - cx2) + Math.abs(my - cy2) > 0.5) requestAnimationFrame(loop); else gl = false; };
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; cg.classList.add("on"); if (!gl) { gl = true; requestAnimationFrame(loop); } }, { passive: true });
  }
  streams();
  kick();

  window.JOTHOR_RERENDER = () => { try { zf.gp.value = CONFIG.goldPricePerGram; zf.sp.value = CONFIG.silverPricePerGram; } catch (e) {} applyLang(); };
  applyLang();

  // deep link to a work video: #v=woman
  const m = location.hash.match(/^#v=([\w-]+)/);
  if (m) { const w = WORKS.find((x) => x.v === m[1]); if (w) setTimeout(() => $(`.w-card[data-id="${w.v}"]`)?.click(), 300); }
})();
