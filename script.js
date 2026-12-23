document.addEventListener("DOMContentLoaded", () => {
  const curtainOverlay = document.getElementById("curtain-overlay");
  const invitationContainer = document.getElementById("invitation-container");
  const permanentFrame = document.getElementById("permanent-frame");
  const weddingAudio = document.getElementById("wedding-audio");
  const slips = Array.from(document.querySelectorAll(".slip"));
  if (!curtainOverlay || !invitationContainer || !slips.length) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // ================================================================
  // YOUR TIMING CONTROL PANEL - EDIT ONLY THIS SECTION
  // All numbers below are SECONDS, counted from the start of each page.
  // "duration" = seconds before moving to the next page.
  // "at" = second when that block starts appearing (not its duration).
  // Keep each "at" less than its page duration and in ascending order.
  // Existing couple-image animation lengths are controlled by CSS, NOT here.
  // Cover + all page durations = total invitation runtime (currently 60s).
  // The closing page stays on screen after its duration.
  // ================================================================
  const TIMING = {
    cover: 3,
    pages: [
      { duration: 18, blocks: [
        {name:"Arabic Bismillah",at:1.5},
        {name:"Bismillah translation",at:3.5},
        {name:"Upper divider",at:5.0},
        {name:"Quran verse, translation and citation",at:6.5,parts:[{selector:".arabic-ayah",at:6.5},{selector:".english-ayah",at:9.0},{selector:"cite",at:11.5}]},
        {name:"Lower divider",at:13.0},
        {name:"Formal invitation paragraph",at:15.5}
      ]},
      { duration: 15, blocks: [
        {name:"The Blessed Union heading",at:0.5},
        {name:"Walking couple image animation",at:1.5},
        {name:"Bride family details",at:5.0},
        {name:"Weds emblem",at:6.5},
        {name:"Groom family details",at:8.0},
        {name:"Presence and blessings",at:10.0},
        {name:"Celebration message",at:12.0}
      ]},
      { duration: 12, blocks: [
        {name:"Save The Date",at:0.5},
        {name:"Nikah Ceremony heading",at:2.0},
        {name:"Seated couple image animation",at:3.5},
        {name:"Nikah date",at:7.0},
        {name:"Nikah time and venue",at:9.0}
      ]},
      { duration: 9, blocks: [
        {name:"Celebration Feast heading",at:0.5},
        {name:"Dinner Follows heading",at:2.0},
        {name:"Dinner date",at:3.5},
        {name:"Divider",at:4.5},
        {name:"Dinner time and venue",at:6.5}
      ]},
      { duration: 11, blocks: [
        {name:"Sunnah Reception heading",at:0.5},
        {name:"Dawat-e-Walima heading",at:2.0},
        {name:"Reception couple image animation",at:4.0},
        {name:"Walima date",at:6.0},
        {name:"Walima time and venue",at:8.0}
      ]},
      { duration: 13, blocks: [
        {name:"With Warm Regards",at:0.5},
        {name:"Arabic JazakAllah",at:1.5},
        {name:"JazakAllah Khair",at:1.5},
        {name:"Upper divider",at:2.5},
        {name:"Spacing 1",at:2.5},
        {name:"Gifts and blessings note",at:3.5},
        {name:"Lower divider",at:5.5},
        {name:"Arabic closing Dua",at:7.0},
        {name:"English closing Dua",at:9.0},
        {name:"Spacing 2",at:9.0},
        {name:"Compliments",at:10.5}
      ]}
    ]
  };
  // ================== END OF TIMING CONTROL PANEL ==================
  // Helpful warnings if a timing is mistyped.
  TIMING.pages.forEach((page,i) => {
    const actual = slips[i]?.querySelector('.card-inner')?.children.length;
    if (actual !== page.blocks.length) console.warn(`Page ${i+1}: expected ${actual} timing entries, got ${page.blocks.length}`);
    page.blocks.forEach((block,j) => {
      if (block.at < 0 || block.at >= page.duration || (j && block.at < page.blocks[j-1].at))
        console.warn(`Check timing: page ${i+1}, block ${j+1} (${block.name})`);
    });
  });
  const pageTimers = [];
  let activeIndex = -1;
  function clearPageTimers() { while(pageTimers.length) clearTimeout(pageTimers.pop()); }
  function syncPermanentFrame() {
    if (!permanentFrame) return;
    const rect = slips[0].querySelector(".card-frame").getBoundingClientRect();
    Object.assign(permanentFrame.style, {left:rect.left+"px",top:rect.top+"px",width:rect.width+"px",height:rect.height+"px"});
  }
  function blocksFor(slip) {
    const inner=slip.querySelector(".card-inner");
    if (!inner) return [];
    // Group consecutive related text into one reveal. Existing visual scenes stay independent.
    return Array.from(inner.children).filter(el => !el.matches(".scroll-cue,.quiet-scroll-cue,.map-btn,.replay-btn"));
  }
  slips.forEach(slip => blocksFor(slip).forEach(block => {
    block.classList.add("sequence-block");
    if(block.matches(".slip-kicker,.event-title,.groom-name,.weds-emblem,.person-block") || block.querySelector(".groom-name,.parent-name")) block.classList.add("reveal-zoom");
    else if(block.matches(".arabic-bismillah,.transliteration,.quran-ayah,.arabic-jazakallah,.arabic-ayah,.english-ayah,.jazakallah-sub")) block.classList.add("reveal-fade");
    else if(block.matches(".ornament-divider")) block.classList.add("reveal-silk");
  }));
  function setPage(index) {
    clearPageTimers();
    slips.forEach(slip => {
      slip.classList.remove("page-active","in-view","scene-active","cue-ready");
      slip.querySelectorAll(".sequence-block").forEach(el=>el.classList.remove("sequence-visible"));
      slip.querySelectorAll(".ayah-part-visible").forEach(el=>el.classList.remove("ayah-part-visible"));
    });
    activeIndex=index;
    const slip=slips[index];
    slip.classList.add("page-active","in-view");
    const blocks=blocksFor(slip);
    const schedule = TIMING.pages[index];
    blocks.forEach((block,i) => {
      const entry=schedule.blocks[i];
      if (!entry) return;
      pageTimers.push(setTimeout(() => {
        if (activeIndex !== index) return;
        block.classList.add("sequence-visible");
        if (block.classList.contains("couple-infographic")) slip.classList.add("scene-active");
      }, Math.max(0,entry.at)*1000));
      if (entry.parts) entry.parts.forEach(part => {
        const element = block.querySelector(part.selector);
        if (!element) return;
        pageTimers.push(setTimeout(() => {
          if (activeIndex !== index) return;
          element.classList.add("ayah-part-visible");
        }, Math.max(0,part.at)*1000));
      });
    });
    if (index < slips.length-1)
      pageTimers.push(setTimeout(() => setPage(index+1),schedule.duration*1000));
    // Last page stays visible permanently; no replay or looping.
  }
  function openInvitation(){
    syncPermanentFrame();
    curtainOverlay.classList.add("opened");
    invitationContainer.classList.add("visible");
    invitationContainer.setAttribute("aria-hidden","false");
    setPage(0);
    // Preserve background audio without a visible toggle; browsers may reject unattended autoplay.
    if(weddingAudio){ const p=weddingAudio.play(); if(p && p.catch)p.catch(()=>{}); }
  }
  window.addEventListener("resize",syncPermanentFrame);
  window.addEventListener("load",syncPermanentFrame);
  if(document.fonts)document.fonts.ready.then(syncPermanentFrame);
  // Wait for one natural click or tap before starting the invitation.
let invitationStarted = false;

function startInvitationOnce() {
  if (invitationStarted) return;
  invitationStarted = true;

  // Start the cover countdown only after the first interaction.
  setTimeout(openInvitation, TIMING.cover * 1000);
}

document.addEventListener("pointerdown", startInvitationOnce, {
  once: true
});

// Keyboard accessibility, without displaying a prompt.
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    startInvitationOnce();
  }
});
  const canvas =
    document.getElementById("shimmer-canvas");

  if (canvas) {

    const ctx = canvas.getContext("2d");

    if (ctx) {

      let particles = [];

      function resizeCanvas() {

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

      }

      window.addEventListener(
        "resize",
        resizeCanvas
      );

      resizeCanvas();

      // Create shimmer particles
      for (let i = 0; i < 250; i++) {

        particles.push({

          x: Math.random() * canvas.width,

          y: Math.random() * canvas.height,

          r: Math.random() * 2.2 + 0.8,

          dx: (Math.random() - 0.5) * 0.25,

          dy: Math.random() * 0.35 + 0.12,

          alpha: Math.random() * 0.45 + 0.15

        });

      }

      function animateShimmer() {

        ctx.clearRect(
          0,
          0,
          canvas.width,
          canvas.height
        );

        particles.forEach((p) => {

          ctx.beginPath();

          ctx.arc(
            p.x,
            p.y,
            p.r,
            0,
            Math.PI * 2
          );

          ctx.fillStyle =
            `rgba(183, 110, 121, ${p.alpha})`;

          ctx.fill();

          p.x += p.dx;
          p.y += p.dy;

          if (p.y > canvas.height) {

            p.y = -5;

            p.x =
              Math.random() * canvas.width;

          }

          if (p.x > canvas.width) {
            p.x = 0;
          }

          if (p.x < 0) {
            p.x = canvas.width;
          }

        });

        requestAnimationFrame(animateShimmer);

      }

      animateShimmer();

    }
  }

  /* =========================================
     RESPONSIVE INVITATION CARD SCALING
     ========================================= */

  function fitInvitationCards() {

    const cards = Array.from(
      document.querySelectorAll(".card-frame")
    );

    if (!cards.length) return;

    const BASE_WIDTH = 440;
    const BASE_HEIGHT = 820;
    const EXTRA_MARGIN = 8;

    // Reset previous measurements
    cards.forEach((card) => {

      card.style.transform = "none";

      card.style.width =
        BASE_WIDTH + "px";

      card.style.height =
        BASE_HEIGHT + "px";

    });

    let commonScale = 1;

    let maxContentHeight = BASE_HEIGHT;

    // Find tallest content
    cards.forEach((card) => {

      const inner =
        card.querySelector(".card-inner");

      if (!inner) return;

      const style = getComputedStyle(card);

      const extras =
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) +
        parseFloat(style.borderBottomWidth);

      maxContentHeight = Math.max(
        maxContentHeight,
        inner.scrollHeight + extras
      );

    });

    // Give every card the same natural height
    cards.forEach((card) => {

      card.style.height =
        maxContentHeight + "px";

    });

    // Calculate common scale
    cards.forEach((card) => {

      const slip = card.closest(".slip");

      if (!slip) return;

      const style = getComputedStyle(slip);

      const availableWidth =
        slip.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight) -
        EXTRA_MARGIN * 2;

      const availableHeight =
        slip.clientHeight -
        parseFloat(style.paddingTop) -
        parseFloat(style.paddingBottom) -
        EXTRA_MARGIN * 2;

      commonScale = Math.min(
        commonScale,
        availableWidth / BASE_WIDTH,
        availableHeight / maxContentHeight
      );

    });

    commonScale = Math.max(
      0.1,
      Math.min(commonScale, 1)
    );

    // Apply identical scaling
    cards.forEach((card) => {

      card.style.transform =
        `scale(${commonScale})`;

    });

  }

  /* =========================================
     AUTOMATIC CARD FITTING
     ========================================= */

  window.addEventListener(
    "load",
    fitInvitationCards
  );

  window.addEventListener(
    "resize",
    fitInvitationCards
  );

  // Fit after custom fonts load
  if (document.fonts) {

    document.fonts.ready.then(
      fitInvitationCards
    );

  }

  // Fit after images load
  document.querySelectorAll(
    ".card-frame img"
  ).forEach((img) => {

    if (!img.complete) {

      img.addEventListener(
        "load",
        fitInvitationCards
      );

    }

  });

    // Initial fit
    fitInvitationCards();
    positionCountdown(false, false);

});