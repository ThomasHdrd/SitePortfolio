/* Études de cas mobiles (Rewind, PetCare) : motion 3D. Voir casestudy3d.css. */
(function () {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* 1. Scène hero : déploiement en éventail + suivi de la souris */
    document.querySelectorAll(".cs-stage").forEach((stage) => {
        if (reduce) { stage.classList.add("is-open"); return; }
        // déploiement quand la scène apparaît à l'écran
        const open = () => stage.classList.add("is-open");
        if ("IntersectionObserver" in window) {
            const io = new IntersectionObserver((entries) => {
                if (entries.some((e) => e.isIntersecting)) { setTimeout(open, 250); io.disconnect(); }
            }, { threshold: 0.25 });
            io.observe(stage);
        } else open();

        const zone = stage.closest("section") || stage;
        zone.addEventListener("pointermove", (e) => {
            if (e.pointerType !== "mouse") return;
            const r = stage.getBoundingClientRect();
            const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
            const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
            stage.style.setProperty("--ry", (-10 + nx * 12).toFixed(2) + "deg");
            stage.style.setProperty("--rx", (6 - ny * 8).toFixed(2) + "deg");
        });
        zone.addEventListener("pointerleave", () => {
            stage.style.removeProperty("--ry");
            stage.style.removeProperty("--rx");
        });
    });

    /* 2. Maquettes qui se redressent pendant le scroll */
    const rise = [...document.querySelectorAll(".cs-section .cs-img-full")];
    if (!reduce && rise.length) {
        rise.forEach((el) => el.classList.add("cs-rise"));
        let ticking = false;
        const update = () => {
            ticking = false;
            const vh = window.innerHeight;
            rise.forEach((el) => {
                const top = el.getBoundingClientRect().top;
                // 0 quand le haut de l'image entre par le bas, 1 quand il atteint 55 % de l'écran
                const p = Math.max(0, Math.min(1, (vh - top) / (vh * 0.45)));
                el.style.setProperty("--p", p.toFixed(3));
            });
        };
        const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        update();
    }

    /* 3. Écrans inclinables au survol */
    if (!reduce) {
        document.querySelectorAll(".cs-phones img").forEach((img) => {
            img.classList.add("ph-tilt");
            img.addEventListener("pointermove", (e) => {
                if (e.pointerType !== "mouse") return;
                const r = img.getBoundingClientRect();
                img.style.setProperty("--tx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
                img.style.setProperty("--ty", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
                img.classList.add("is-tilting");
            });
            img.addEventListener("pointerleave", () => {
                img.classList.remove("is-tilting");
                img.style.removeProperty("--tx");
                img.style.removeProperty("--ty");
            });
        });
    }
})();
