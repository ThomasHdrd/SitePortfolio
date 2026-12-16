// MOTION — orbites 3D du hero, vitrine d'écrans, micro-animations (script classique, compatible file://)

// ---------- 2. Vitrine d'écrans + curseur Figma ----------
    (() => {
      const show = document.querySelector(".showcase");
      if (!show) return;
      const stage = show.querySelector(".stage");
      const devices = [...show.querySelectorAll(".device")];
      const cursor = show.querySelector(".fig-cursor");
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
      const lang = () => document.documentElement.lang === "en" ? "en" : "fr";

      let current = devices[1];
      const place = () => {
        if (!cursor) return;
        const s = show.getBoundingClientRect(), r = current.getBoundingClientRect();
        cursor.style.left = r.right - s.left - r.width * 0.18 + "px";
        cursor.style.top = r.bottom - s.top - r.height * 0.12 + "px";
      };
      const select = (d) => { current = d; place(); };

      // La sélection suit les écrans pendant l'inclinaison et le flottement
      let raf;
      const follow = () => { place(); raf = requestAnimationFrame(follow); };
      new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting && !reduce) follow();
      }).observe(show);

      setTimeout(() => select(current), 900);
      addEventListener("resize", place);

      // Le curseur passe d'un écran à l'autre, sauf quand on survole la scène
      let i = 1, paused = false;
      if (!reduce) setInterval(() => { if (!paused) { i = (i + 1) % devices.length; select(devices[i]); } }, 3200);
      devices.forEach((d, k) => {
        d.addEventListener("pointerenter", () => { paused = true; i = k; select(d); });
        d.addEventListener("pointerleave", () => (paused = false));
        d.addEventListener("focus", () => select(d));
      });

      // Inclinaison de la scène selon la souris
      if (fine && !reduce) {
        const hero = show.closest("section");
        hero.addEventListener("pointermove", (e) => {
          const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
          stage.style.setProperty("--ry", `${-16 + x * 18}deg`);
          stage.style.setProperty("--rx", `${7 - y * 10}deg`);
        });
        hero.addEventListener("pointerleave", () => {
          stage.style.removeProperty("--ry");
          stage.style.removeProperty("--rx");
        });
      }
    })();
  
// ---------- 3. Micro-animations ----------
    (() => {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

      // 1. Progression de lecture
      const bar = document.createElement("div");
      bar.className = "scroll-progress";
      document.body.prepend(bar);
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      };
      addEventListener("scroll", onScroll, { passive: true });
      onScroll();

      if (reduce) return;

      // 5. Entrée de page
      document.body.classList.add("page-enter");

      if (finePointer) {
        // 3. Inclinaison 3D des cartes
        // vignettes posées directement dans la carte : on les entoure d'un cadre
        // pour que l'image puisse glisser en profondeur sans déborder (comme sur l'accueil)
        document.querySelectorAll(".cards .card > img, .experience-card > img").forEach((img) => {
          const cover = document.createElement("div");
          cover.className = "cover";
          img.before(cover);
          cover.append(img);
        });
        document.querySelectorAll(".card, .experience-card").forEach((card) => {
          // la classe est ajoutée au premier survol, après l'apparition en cascade
          card.addEventListener("pointerenter", () => card.classList.add("tilt"), { once: true });
          const maxFor = (w) => card.closest("#projets, .cards, .experience-grid") && w <= 700 ? 6 : w > 600 ? 1.5 : 4; // grandes cartes : inclinaison discrète
          card.addEventListener("pointermove", (e) => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            card.classList.add("is-tilting");
            card.style.setProperty("--mx", `${x * 100}%`);
            card.style.setProperty("--my", `${y * 100}%`);
            // profondeur : l'image de couverture glisse un peu à l'opposé de la souris
            card.style.setProperty("--px", (x - 0.5).toFixed(3));
            card.style.setProperty("--py", (y - 0.5).toFixed(3));
            const max = maxFor(r.width);
            card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateY(-4px)`;
          });
          card.addEventListener("pointerleave", () => {
            card.classList.remove("is-tilting");
            card.style.transform = "";
            card.style.setProperty("--px", 0);
            card.style.setProperty("--py", 0);
          });
        });

        // 4. Boutons principaux magnétiques
        document.querySelectorAll(".btn-primary").forEach((btn) => {
          btn.classList.add("magnetic");
          btn.addEventListener("pointermove", (e) => {
            const r = btn.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
            btn.style.transform = `translate(${dx * 0.18}px, ${dy * 0.25}px)`;
          });
          btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
        });
      }

      // 5. Sortie de page sur les liens internes
      document.addEventListener("click", (e) => {
        const a = e.target.closest("a[href]");
        if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) return;
        const url = new URL(a.href, location.href);
        if (url.origin !== location.origin || url.pathname === location.pathname || /\.(pdf|mp4)$/i.test(url.pathname)) return;
        e.preventDefault();
        document.body.classList.add("page-leave");
        setTimeout(() => (location.href = url.href), 230);
      });
      addEventListener("pageshow", (e) => e.persisted && document.body.classList.remove("page-leave"));
    })();
  
// ---------- 4. Logos logiciels : inclinaison 3D au survol ----------
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll(".logo-wall img").forEach((logo) => {
    // classe ajoutée au premier survol, pour ne pas gêner l'apparition en cascade
    logo.addEventListener("pointerenter", () => logo.classList.add("logo-tilt"), { once: true });
    logo.addEventListener("pointermove", (e) => {
      const r = logo.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      logo.classList.add("is-tilting");
      logo.style.transform = `perspective(500px) rotateX(${-y * 22}deg) rotateY(${x * 22}deg) translateZ(18px) scale(1.06)`;
    });
    logo.addEventListener("pointerleave", () => {
      logo.classList.remove("is-tilting");
      logo.style.transform = "";
    });
  });
})();

// ---------- 1. Photo en 3D : anneaux qui passent devant et derrière (en dernier : attend Three.js) ----------
(async () => {
const media3d = document.querySelector(".hero-media");
const photo3d = media3d && media3d.querySelector("img");
const reduce3d = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small3d = matchMedia("(max-width: 768px)").matches;

if (photo3d && !small3d) {
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");
    if (!photo3d.complete) await new Promise((r) => photo3d.addEventListener("load", r, { once: true }));

    const canvas = document.createElement("canvas");
    canvas.className = "orbit-3d";
    canvas.setAttribute("aria-hidden", "true");
    media3d.appendChild(canvas);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 11;
    const group = new THREE.Group();
    scene.add(group);

    const SOFT = new THREE.Color("#9cc3e7"), PEACH = new THREE.Color("#f2c3b2"), BLUE = new THREE.Color("#328ad3");

    // La photo, entière, en texture avec coins arrondis
    const TH = 1000, TW = Math.round(TH * photo3d.naturalWidth / photo3d.naturalHeight);
    const pc = document.createElement("canvas");
    pc.width = TW; pc.height = TH;
    const ctx = pc.getContext("2d");
    ctx.beginPath(); ctx.roundRect(0, 0, TW, TH, TH * 0.055); ctx.clip();
    ctx.drawImage(photo3d, 0, 0, TW, TH);
    ctx.strokeStyle = "rgba(242,233,220,.22)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(2, 2, TW - 4, TH - 4, TH * 0.055); ctx.stroke();
    // En file:// l'image est « d'une autre origine » : WebGL refuse de s'en servir.
    // Dans ce cas, la photo HTML reste visible et un plan invisible masque les anneaux derrière elle.
    let lite = false;
    try { ctx.getImageData(0, 0, 1, 1); } catch { lite = true; }
    const tex = new THREE.CanvasTexture(lite ? document.createElement("canvas") : pc);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
      lite ? new THREE.MeshBasicMaterial({ colorWrite: false }) : new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5 }));
    group.add(plane);

    // Halo lumineux derrière la photo
    const gc = document.createElement("canvas");
    gc.width = gc.height = 256;
    const g = gc.getContext("2d");
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(50,138,211,.55)"); grad.addColorStop(0.5, "rgba(50,138,211,.15)"); grad.addColorStop(1, "rgba(50,138,211,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false }));
    glow.position.z = -1.2;
    if (!lite) group.add(glow);

    // Anneaux + satellites (ils passent réellement derrière la photo)
    const orbits = [
      { rot: [1.22, 0.0, 0.32], col: SOFT, speed: 0.5, k: 0.62 },
      { rot: [1.02, 0.55, -0.62], col: PEACH, speed: -0.36, k: 0.7 },
    ].map(({ rot, col, speed, k }) => {
      const pivot = new THREE.Group();
      pivot.rotation.set(...rot);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 240), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6 }));
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: col }));
      dot.add(new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.2, depthWrite: false })));
      pivot.add(ring, dot);
      group.add(pivot);
      return { ring, dot, speed, k, r: 1, angle: Math.random() * Math.PI * 2 };
    });

    // Poussière d'étoiles autour
    const n = 160, pts = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const rr = 2.6 + Math.random() * 1.4, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      pts.set([rr * Math.sin(ph) * Math.cos(th), rr * Math.sin(ph) * Math.sin(th) * 1.15, rr * Math.cos(ph)], i * 3);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: BLUE.clone().lerp(SOFT, 0.5), size: 0.03, transparent: true, opacity: 0.7, depthWrite: false }));
    group.add(dust);

    // La photo 3D a exactement la taille de l'image HTML qu'elle remplace
    const fit = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || !photo3d.clientHeight) return; // pas encore mis en page
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const ppu = h / (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      const pw = photo3d.clientWidth / ppu, ph = photo3d.clientHeight / ppu;
      plane.scale.set(pw, ph, 1);
      glow.scale.set(ph * 1.5, ph * 1.5, 1);
      orbits.forEach((o) => {
        o.r = ph * o.k;
        o.ring.geometry.dispose();
        o.ring.geometry = new THREE.TorusGeometry(o.r, 0.012, 8, 240);
      });
    };
    fit();
    addEventListener("resize", fit);
    new ResizeObserver(fit).observe(photo3d);

    // Inclinaison selon la souris
    let tx = 0, ty = 0;
    addEventListener("pointermove", (e) => {
      tx = (e.clientY / innerHeight - 0.5) * 0.28;
      ty = (e.clientX / innerWidth - 0.5) * 0.42;
    }, { passive: true });

    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

    const clock = new THREE.Clock();
    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
      if (visible) {
        orbits.forEach((o) => {
          o.angle += dt * o.speed;
          o.dot.position.set(Math.cos(o.angle) * o.r, Math.sin(o.angle) * o.r, 0);
        });
        dust.rotation.y -= dt * 0.03;
        if (!lite) {
          plane.position.y = Math.sin(t * 0.8) * 0.06;
          group.rotation.x += (tx - group.rotation.x) * 0.05;
          group.rotation.y += (ty + Math.sin(t * 0.4) * 0.05 - group.rotation.y) * 0.05;
        }
        renderer.render(scene, camera);
      }
      if (!reduce3d) requestAnimationFrame(tick);
    };
    tick();
    // on remplace l'image HTML seulement une fois la scène dessinée
    requestAnimationFrame(() => media3d.classList.add(lite ? "has-3d-lite" : "has-3d"));
  } catch (err) {
    console.warn("Photo 3D désactivée :", err);
  }
}
})();

// ---------- 6. Visuel principal des projets (.video-wrap) : motion 3D ----------
(() => {
  if (document.body.classList.contains("home")) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const fine = matchMedia("(pointer: fine)").matches;
  document.querySelectorAll(".video-wrap:not([data-logo3d])").forEach((wrap) => {
    wrap.classList.add("vw-3d", "vw-enter");
    // entrée : le visuel pivote vers sa position quand il apparaît
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      wrap.style.transition = "transform 1.1s cubic-bezier(.2,.8,.2,1), opacity .8s ease, box-shadow .7s ease";
      requestAnimationFrame(() => wrap.classList.remove("vw-enter"));
      setTimeout(() => (wrap.style.transition = ""), 1200);
    }, { threshold: 0.15 });
    io.observe(wrap);
    setTimeout(() => wrap.classList.remove("vw-enter"), 2500); // sécurité : jamais invisible

    if (!fine) return;
    const MAX = 7; // degrés
    const set = (nx, ny) => {
      wrap.style.setProperty("--vy", (nx * MAX).toFixed(2) + "deg");
      wrap.style.setProperty("--vx", (-ny * MAX).toFixed(2) + "deg");
      wrap.style.setProperty("--vy-n", nx.toFixed(3));
      wrap.style.setProperty("--vx-n", (-ny).toFixed(3));
    };
    wrap.addEventListener("pointermove", (e) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      wrap.classList.add("vw-live");
      wrap.style.setProperty("--gx", `${x * 100}%`);
      wrap.style.setProperty("--gy", `${y * 100}%`);
      set(x * 2 - 1, y * 2 - 1);
    });
    wrap.addEventListener("pointerleave", () => { wrap.classList.remove("vw-live"); set(0, 0); });
  });
})();

// ---------- 7. Logos en relief 3D (Expériences pro sans captures) ----------
(() => {
  const LAYERS = 10; // couches empilées = épaisseur du logo
  document.querySelectorAll("[data-logo3d]").forEach((host) => {
    const src = host.querySelector("img");
    if (!src) return;
    const scene = document.createElement("div");
    scene.className = "logo3d";
    scene.setAttribute("role", "img");
    scene.setAttribute("aria-label", src.alt);
    let layers = "";
    for (let i = 0; i < LAYERS; i++) layers += `<img src="${src.getAttribute("src")}" alt="" style="--i:${i}">`;
    scene.innerHTML = `<div class="l3-rig"><div class="l3-ring"></div><div class="l3-ring r2"></div><div class="l3-spin">${layers}</div></div><div class="l3-floor"></div>`;
    host.replaceChildren(scene);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    const rig = scene.querySelector(".l3-rig");
    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width * 2 - 1, ny = (e.clientY - r.top) / r.height * 2 - 1;
      rig.style.setProperty("--ly", (nx * 22).toFixed(1) + "deg");
      rig.style.setProperty("--lx", (-ny * 16).toFixed(1) + "deg");
    });
    host.addEventListener("pointerleave", () => { rig.style.removeProperty("--ly"); rig.style.removeProperty("--lx"); });
  });
})();

// ---------- 8. Boutons « Voir mon CV » : PDF dans la langue affichée ----------
(() => {
  const CV = { fr: "cv/CV2027_ThomasHoudard_Designer_FR.pdf", en: "cv/Resume2027_ThomasHoudard_Designer.pdf" };
  const sync = () => {
    const lang = document.documentElement.lang === "en" ? "en" : "fr";
    document.querySelectorAll("a[data-cv]").forEach((a) => a.setAttribute("href", CV[lang]));
  };
  sync();
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();

// ---------- 9. Ancre d'une autre page : se recaler une fois les images chargées ----------
(() => {
  if (!location.hash || location.hash.length < 2) return;
  let target;
  try { target = document.querySelector(location.hash); } catch { return; }
  if (!target) return;
  const go = () => target.scrollIntoView({ block: "start", behavior: "instant" });
  addEventListener("load", () => { go(); setTimeout(go, 400); });
})();

// ---------- 10. Étiquettes des cartes : texte entier sur une ligne ----------
// On resserre d'abord l'espacement des lettres, puis on réduit la taille (10 px minimum).
// Si le texte ne tient toujours pas, il passe sur deux lignes : jamais de « … ».
(() => {
  const SEL = ".card .category, .experience-card .category";
  const fitOne = (el) => {
    el.style.fontSize = "";
    el.style.letterSpacing = "";
    el.style.whiteSpace = "";
    el.style.textOverflow = "";
    if (!el.clientWidth) return; // carte masquée (ex. section repliée)
    const cs = getComputedStyle(el);
    let fs = parseFloat(cs.fontSize);
    let ls = parseFloat(cs.letterSpacing) || 0;
    for (let i = 0; i < 40 && el.scrollWidth > el.clientWidth + 1; i++) {
      if (ls > 0.4) { ls = Math.max(0.4, ls - 0.4); el.style.letterSpacing = ls + "px"; }
      else if (fs > 10) { fs = Math.max(10, fs - 0.5); el.style.fontSize = fs + "px"; }
      else break;
    }
    // texte trop long même réduit (phrase entière) : retour à la taille normale, sur deux lignes
    if (el.scrollWidth > el.clientWidth + 1) {
      el.style.fontSize = "";
      el.style.letterSpacing = "";
      el.style.whiteSpace = "normal";
      el.style.textOverflow = "clip";
    }
  };
  const fitAll = () => document.querySelectorAll(SEL).forEach(fitOne);
  let t;
  const later = () => { clearTimeout(t); t = setTimeout(fitAll, 120); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitAll);
  addEventListener("load", fitAll);
  addEventListener("resize", later);
  new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  document.querySelectorAll("details").forEach((d) => d.addEventListener("toggle", later));
})();
