/* يطبّق بيانات لوحة التحكم (من /data.js) قبل ما يرسم الموقع.
   إذا ما وصلت البيانات، الموقع بيشتغل بالبيانات الموجودة في projects.js */
(function () {
  const D = window.JOTHOR_LIVE;
  if (!D) return;
  try {
    const swap = (arr, rows) => { if (Array.isArray(rows) && rows.length) arr.splice(0, arr.length, ...rows); };
    swap(PROJECTS, D.projects);
    swap(WELLS, D.wells);
    swap(WORKS, D.works);
    swap(POSTERS, D.posters);
    const s = D.settings || {};
    for (const k of ["whatsapp", "whatsapp2", "email", "facebook", "instagram", "x", "goldPricePerGram", "silverPricePerGram"])
      if (s[k] !== undefined && s[k] !== null && s[k] !== "") CONFIG[k] = s[k];
    if (s.ticker && Object.values(s.ticker).some((a) => a && a.length)) window.JOTHOR_TICKER = s.ticker;
    const hv = document.querySelector(".hero-video");
    if (hv && s.heroVideo) {
      hv.querySelectorAll("source").forEach((x) => x.remove());
      const src = document.createElement("source");
      src.dataset.src = s.heroVideo; src.type = "video/mp4"; hv.appendChild(src);
    }
    if (hv && s.heroPoster) hv.poster = s.heroPoster;
    const cv = document.getElementById("campaignVideo");
    if (cv && s.campaignVideo) cv.src = s.campaignVideo;
    if (cv && s.campaignPoster) cv.poster = s.campaignPoster;
    window.JOTHOR_RERENDER && window.JOTHOR_RERENDER();
  } catch (e) {
    console.warn("live data: using local data", e);
  }
})();
