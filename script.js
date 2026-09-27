/* ============================================================
   PIXEL-ART PORTFOLIO — script.js
   Loading screen, nav, accordion, scroll-reveal, bg canvas
   ============================================================ */

(function () {
    "use strict";

    /* --------------------------------------------------
       1. LOADING SCREEN (plays once per session)
       -------------------------------------------------- */
    const loadingScreen = document.getElementById("loading-screen");
    const bootTextEl    = document.getElementById("boot-text");
    const barFill       = document.getElementById("loading-bar-fill");

    const BOOT_LINES = [
        "> INITIALIZING PORTFOLIO...",
        "> LOADING PIXEL ASSETS...",
        "> COMPILING SKILLS...",
        "> READY."
    ];

    function skipLoader() {
        loadingScreen.classList.add("hidden");
        document.body.style.overflow = "";
        setTimeout(() => { loadingScreen.style.display = "none"; }, 500);
    }

    if (sessionStorage.getItem("visited")) {
        // Already visited this session — skip instantly
        loadingScreen.style.display = "none";
    } else {
        // First visit — run the loading animation
        document.body.style.overflow = "hidden";
        sessionStorage.setItem("visited", "1");

        // Allow skipping with any key or tap
        const skipHandler = () => { skipLoader(); window.removeEventListener("keydown", skipHandler); window.removeEventListener("click", skipHandler); };
        window.addEventListener("keydown", skipHandler);
        window.addEventListener("click", skipHandler);

        let lineIdx = 0;
        let charIdx = 0;
        let percent = 0;

        function typeBootText() {
            if (lineIdx >= BOOT_LINES.length) {
                // Done typing — fill bar and dismiss
                barFill.style.width = "100%";
                setTimeout(skipLoader, 400);
                return;
            }

            const line = BOOT_LINES[lineIdx];
            if (charIdx <= line.length) {
                bootTextEl.textContent = line.substring(0, charIdx) + "█";
                charIdx++;
                // Update bar
                percent = ((lineIdx / BOOT_LINES.length) + (charIdx / line.length) / BOOT_LINES.length) * 100;
                barFill.style.width = Math.min(percent, 95) + "%";
                setTimeout(typeBootText, 35 + Math.random() * 25);
            } else {
                lineIdx++;
                charIdx = 0;
                setTimeout(typeBootText, 300);
            }
        }

        // Start after a tiny delay so CSS renders
        setTimeout(typeBootText, 300);
    }

    /* --------------------------------------------------
       2. NAVIGATION — hamburger toggle
       -------------------------------------------------- */
    const hamburger  = document.getElementById("hamburger");
    const mobileMenu = document.getElementById("mobile-menu");

    hamburger.addEventListener("click", () => {
        const isOpen = hamburger.classList.toggle("active");
        mobileMenu.classList.toggle("open");
        hamburger.setAttribute("aria-expanded", isOpen);
        mobileMenu.setAttribute("aria-hidden", !isOpen);
    });

    // Close mobile menu when a link is clicked
    mobileMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            hamburger.classList.remove("active");
            mobileMenu.classList.remove("open");
            hamburger.setAttribute("aria-expanded", "false");
            mobileMenu.setAttribute("aria-hidden", "true");
        });
    });

    /* --------------------------------------------------
       3. EXPERIENCE ACCORDION
       -------------------------------------------------- */
    document.querySelectorAll(".exp-toggle").forEach((btn) => {
        btn.addEventListener("click", () => {
            const row     = btn.closest(".exp-row");
            const details = row.querySelector(".exp-details");
            const isOpen  = details.classList.toggle("open");
            btn.classList.toggle("open");
            btn.setAttribute("aria-expanded", isOpen);
            details.setAttribute("aria-hidden", !isOpen);
        });
    });

    /* --------------------------------------------------
       4. SCROLL-REVEAL with IntersectionObserver
       -------------------------------------------------- */
    const revealEls = document.querySelectorAll(".scroll-reveal");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("revealed");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15 }
        );
        revealEls.forEach((el) => observer.observe(el));
    } else {
        // Fallback: just show everything
        revealEls.forEach((el) => el.classList.add("revealed"));
    }

    /* --------------------------------------------------
       5. CONTACT FORM (placeholder handler)
       -------------------------------------------------- */
    const contactForm = document.getElementById("contact-form");
    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const email   = document.getElementById("email-input").value;
        const message = document.getElementById("message-input").value;

        // Option A: mailto fallback
        const mailtoLink = `mailto:janeshnanda@gmail.com?subject=Portfolio Contact from ${encodeURIComponent(email)}&body=${encodeURIComponent(message)}`;
        window.open(mailtoLink, "_blank");

        // Option B: Uncomment to use Formspree / EmailJS fetch:
        // fetch("https://formspree.io/f/YOUR_FORM_ID", {
        //     method: "POST",
        //     headers: { "Content-Type": "application/json" },
        //     body: JSON.stringify({ email, message }),
        // })
        //     .then((res) => { if (res.ok) alert("Message sent!"); })
        //     .catch(() => alert("Something went wrong."));

        contactForm.reset();
    });

    /* --------------------------------------------------
       6. BACKGROUND CANVAS — pixel dot-grid (stars)
       -------------------------------------------------- */
    const canvas = document.getElementById("bg-canvas");
    const ctx    = canvas.getContext("2d");

    let stars = [];
    const STAR_COUNT = 120;

    function resizeCanvas() {
        canvas.width  = window.innerWidth;
        canvas.height = document.documentElement.scrollHeight;
        generateStars();
    }

    function generateStars() {
        stars = [];
        const count = Math.min(STAR_COUNT, Math.floor((canvas.width * canvas.height) / 8000));
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.floor(Math.random() * canvas.width),
                y: Math.floor(Math.random() * canvas.height),
                size: Math.random() < 0.3 ? 2 : 1,
                alpha: 0.15 + Math.random() * 0.4,
                twinkleSpeed: 0.003 + Math.random() * 0.008,
                phase: Math.random() * Math.PI * 2,
            });
        }
    }

    let animFrame;
    function drawStars(time) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const s of stars) {
            const flicker = Math.sin(time * s.twinkleSpeed + s.phase) * 0.2 + s.alpha;
            ctx.fillStyle = `rgba(232, 232, 232, ${Math.max(0.05, flicker)})`;
            ctx.fillRect(s.x, s.y, s.size, s.size);
        }
        animFrame = requestAnimationFrame(drawStars);
    }

    resizeCanvas();
    requestAnimationFrame(drawStars);

    // Debounced resize
    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resizeCanvas, 200);
    });

    // Re-calc canvas height when content changes (accordion expand, etc.)
    const resizeObserver = new ResizeObserver(() => {
        canvas.height = document.documentElement.scrollHeight;
    });
    resizeObserver.observe(document.body);

    /* --------------------------------------------------
       7. SMOOTH SCROLL for anchor links
       -------------------------------------------------- */
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
            const targetId = anchor.getAttribute("href");
            if (targetId === "#") return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const top = target.getBoundingClientRect().top + window.scrollY - 80;
                window.scrollTo({ top, behavior: "smooth" });
            }
        });
    });

})();
