/* يقرأ بيانات الموقع من Firestore ويحدّث الصفحة.
   إذا Firebase مش مضبوط أو صار خطأ، الموقع بيضل يشتغل بالبيانات الموجودة في projects.js */
const cfg = window.FIREBASE_CONFIG || {};
if (cfg.apiKey && cfg.projectId) {
  try {
    const V = "10.12.2";
    const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
    const { getFirestore, collection, getDocs, doc, getDoc } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
    const db = getFirestore(initializeApp(cfg));
    const byOrder = (a, b) => (a.order ?? 999) - (b.order ?? 999);
    const load = async (name) => (await getDocs(collection(db, name))).docs.map((d) => ({ _id: d.id, ...d.data() })).filter((x) => x.active !== false).sort(byOrder);
    const swap = (arr, rows) => { if (rows.length) arr.splice(0, arr.length, ...rows); };

    const [projects, wells, works, posters, settings] = await Promise.all([
      load("projects"), load("wells"), load("works"), load("posters"),
      getDoc(doc(db, "settings", "main")).then((s) => (s.exists() ? s.data() : null))
    ]);
    swap(PROJECTS, projects.map((p) => ({ ...p, id: p.id || p._id })));
    swap(WELLS, wells.map((w) => ({ ...w, id: w.id || w._id })));
    swap(WORKS, works.map((w) => ({ ...w, v: w.v || w._id })));
    if (posters.length) POSTERS.splice(0, POSTERS.length, ...posters.map((p) => p.src));
    if (settings) {
      for (const k of ["whatsapp", "whatsapp2", "email", "facebook", "instagram", "x", "goldPricePerGram", "silverPricePerGram", "showUSDT", "usdt"])
        if (settings[k] !== undefined && settings[k] !== "") CONFIG[k] = settings[k];
      if (settings.ticker) window.JOTHOR_TICKER = settings.ticker;
    }
    window.JOTHOR_RERENDER && window.JOTHOR_RERENDER();
  } catch (e) {
    console.warn("Firebase: using local data", e);
  }
}
