import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from 'react-router-dom'
import './index.css';
import publications from './publications.json'
import projects from './projects.json';
import optimizedImages from './optimized-images.json';

const ASCII_ART = `                                                                                                    
                                                                                                    
                                                                                                    
                                                                                                    
                                                                                                    
                                            =======                                                 
                                        =++-=-=-==--====                                            
                                     ===+=-=+*#####*++++===                                         
                                  ===++*#%@@@@@@@@@@@@@%#*++==                                      
                                ++++*#%@@@@@@@@@@@@@@@@@@@%#*++                                     
                               +*+*%@@@@@@@@@@@@@@@@@@@@@@@@@%*+                                    
                              +++#@@@@@@@@@@@@@@@@@@@@@@@@@@@@@%#                                   
                              +#%@@@@@@@@@@%%%%#####%%@@@@@@@@@@@%%                                 
                             +#@@@@@@@@@@@@%#********#@@@@@@@@@@@@%                                 
                             *%@@@@@@@@@@@%%%*+++++++**#%%%@@@@@@@##                                
                           #**%@@@@%@@@@%%%@%*++++++++++***#%@@@%##*#                               
                           #*%%@@@@@%%%@@@@@#+===========+++*#%@@@%**                               
                           *#%@@@@%%%%@@@@%*+=========+++*++++#@@@%%*                               
                           *%%%@@@#**%%@@@%%#*++===+#%%%%%###++%@%%%*                               
                           *%%@@@%**%%#**##%%%*+==+*##**+++***++%%%%%                               
                            @@@@@*+##*#########*=-=#%%###***++#%#%%+-=                              
                           ==%@%##%%##%%%%#*##%#+=+#*####****+++=#++*+=                             
                           +***%*+*#++**********=--++++**++======+=-=+=                             
                           +*++#++=++========+*+=--=====------=-=+*+==                              
                           ++=*#+====-----===++=----=====--------+++==                              
                           ==+*+*==========+*+===----=+***+==---=*=-=+                              
                            ===+#+======++****%#*++*#*+++*#*+====*=-=                               
                             ===#*+=+=++##**##%%@%%%%####%%%*+=+*#+=                                
                             +=+##*++++#%%%######**+***#%%%%++***##                                 
                                #%###*+*%##@%#*++==--==+++##++*####                                 
                                 %####*+#*+++++++++=======*#####%%                                  
                                 %%%%###%*+==+==+++=+=====###%%%%#                                  
                                  %%%%%%%##++*#%%%###*+++*#%%%%%*                                   
                                   %@@@%%%%#**+*#***++*+*##%%%%*=                                   
                                   +*%@%%%%####*++++++*###%%@%*===                                  
                                 *  +*%@@@@%%###**#*#*%#%%%%%*====                                  
                             +++*###++**%@@@@@@%%%%%%%@@%%%#++===--:..                              
                             *++***%*+++*##%@@@@@@@@@@@@%*+++=====--:..:..  +++*****++++**+         
                             #***+*##++++**###%%%@@@%%#*+++========-:::::::+*******++++******       
                           *########*++++++**######***++++========-::::::=**####********##*****     
                          **###%%#####+++++++****#***++++=========-:::::+*######****###**++++++++++ 
                       **+**#%##%%#####*+++++++*****++++=========-::::-*#######**############%%%@%##
                      *#***##%%##%%######*+++++++++++++=========--:::=*######**#########%%@@%#*****+
                   ++**#######%%###########*+++++++++++++=====---:::=#######*#######%%%@@%###******#
                 ++*****#%%%###%@###########*++++****++++==----::::+#############%%%@%%%###****#####
             +++******#####%@%###%%#####%%%%*++++++++++==----:::::+#########%%%%%%%%####***######## 
          *############**###%%@%##%@%###%%%%%+=======----------::+###########*##***#########%%##### 
         %#*-::::-*###%%%##**#%%@%##%@%###%##+=======----:--:-::*###*##%@@%%%######%%%%%%%%%####### 
        +-:.::::::::-*##%%%%%####%%%%%%%%##%#*======++*#######******#%@@@@@@@@@@%%######%#%#######  
      :::::::::::::::::-+#%%%%%%%####%%%%@%%%##*###############%#####*##*#%%%#%@@@@%%############   
    ::...::::::::::::::::-=*#%%%%%@@%###%%%@@%%#############%%%@%%%%%%%%****##%#%%@@@@%#########    
      ::::::::::::::::::-----=+*#%%%%%@@@%%%%@@@#####%#######%%%@@@@%%%@#****#*#%#%%%@@%#####*      
        :::::::::::::::--:::::--=+*##%%%%%@@@@@@@%%%%#%%%%%%%%@@@@@@@@@%#####*%##%##%%%%%###        
            ::::::::::-::::::::----===+%@@@@@@@@@@%@@@%%%%@@%@@@@@@@@@@########%##@##%%%            
                    ::-::::::::-::::-=#%%##%%%@@@@@@%%@@@@@@@@@@@%%%%@@########@                    `;

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*'))
      return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

const BASE_URL = import.meta.env.BASE_URL || '/';

const getImageUrl = (path) => {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return BASE_URL + path.replace(/^\//, '');
};

// Uses the small WebP versions from `npm run images`, or the original file if there are none.
function ProjectImage({ src, alt, sizes, eager = false, onError, onLoad, imgRef, style }) {
  const optimized = optimizedImages[src.replace(/^\//, '')];
  const url = (width) => `${BASE_URL}images/optimized/${optimized.name}-${width}.webp`;
  return (
    <img
      {...(optimized && {
        sizes,
        srcSet: optimized.widths.map(w => `${url(w)} ${w}w`).join(', '),
        width: optimized.width,
        height: optimized.height,
      })}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      src={optimized ? url(optimized.widths.at(-1)) : getImageUrl(src)}
      alt={alt}
      onError={onError}
      onLoad={onLoad}
      ref={imgRef}
      style={style}
    />
  );
}

// ─── Text animation ───────────────────────────────
// All animations share one requestAnimationFrame loop and write to the text nodes directly,
// so React does not render again on every frame.
const SCRAMBLE_CHARS = '_1/0X#';
const LOAD_SCRAMBLE_MS = 450;
const HOVER_SCRAMBLE_MS = 800;
const FRAME_MS = 20;

const running = new Set();
let frameRequest = 0;
let lastFrameAt = 0;

function runFrame(now) {
  if (now - lastFrameAt >= FRAME_MS - 2) {
    lastFrameAt = now;
    running.forEach(animation => animation.step(now));
  }
  frameRequest = running.size ? requestAnimationFrame(runFrame) : 0;
}

function startAnimation(animation) {
  running.add(animation);
  frameRequest ||= requestAnimationFrame(runFrame);
}

// Calls draw(progress, originalText) for each text node in `element`, then restores the text.
function animateText(element, duration, draw, onDone) {
  // Restore the text first if it is still moving, or the random characters would be saved as the text.
  running.forEach(other => { if (other.element === element) other.stop(); });

  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push({ node: walker.currentNode, text: walker.currentNode.data });

  let startedAt = null;
  const animation = {
    element,
    step(now) {
      startedAt ??= now;
      const progress = (now - startedAt) / duration;
      if (progress >= 1) return animation.stop();
      nodes.forEach(({ node, text }) => { node.data = draw(progress, text); });
    },
    stop() {
      running.delete(animation);
      nodes.forEach(({ node, text }) => { node.data = text; });
      onDone?.();
    },
  };
  startAnimation(animation);
  return animation;
}

const randomChar = () => SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
const isFixedChar = (char) => char === ' ' || char === '\n' || char.charCodeAt(0) > 127;

function drawLoadScramble(progress, text) {
  const revealed = Math.floor(progress * text.length);
  let out = text.slice(0, revealed);
  for (let i = revealed; i < text.length; i++) out += isFixedChar(text[i]) ? text[i] : randomChar();
  return out;
}

function drawHoverScramble(progress, text) {
  const iter = progress * text.length;
  return Array.from(text, (char, i) => {
    if (isFixedChar(char) || i < Math.floor(iter)) return char;
    return Math.random() < 1 - (i - iter) / text.length ? randomChar() : char;
  }).join('');
}

// New elements wait here, so that all positions are read together before anything is changed.
let entering = [];

// "Late" elements that start below the screen scramble once when the visitor scrolls to them.
const lateEntries = new WeakMap();
const lateObserver = new IntersectionObserver(items => {
  items.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    lateObserver.unobserve(target);
    const entry = lateEntries.get(target);
    entry.animation = animateText(target, LOAD_SCRAMBLE_MS, entry.draw);
  });
}, { rootMargin: '0px 0px -12% 0px' });

function startEntering() {
  const batch = entering;
  entering = [];
  const visible = batch.filter(({ element }) => {
    const { top, bottom } = element.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  });
  batch.forEach(entry => {
    if (entry.late && !visible.includes(entry)) {
      lateEntries.set(entry.element, entry);
      lateObserver.observe(entry.element);
    }
  });
  visible.forEach(entry => {
    entry.element.style.visibility = 'hidden';
    entry.timer = setTimeout(() => {
      entry.element.style.visibility = '';
      entry.animation = animateText(entry.element, LOAD_SCRAMBLE_MS, entry.draw);
    }, entry.delay);
  });
}

// Plays the load animation once. Text outside the viewport is shown immediately.
function useEnterAnimation(delay, makeDraw, late = false) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (delay == null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const entry = { element: ref.current, delay, draw: makeDraw(), late };
    if (entering.push(entry) === 1) queueMicrotask(startEntering);
    return () => {
      entering = entering.filter(other => other !== entry);
      clearTimeout(entry.timer);
      lateObserver.unobserve(entry.element);
      entry.animation?.stop();
      entry.element.style.visibility = '';
    };
  }, [delay, makeDraw, late]);
  return ref;
}

const makeLoadScramble = () => drawLoadScramble;
let hoverAnimation = null;

function ScrambleText({ text, delay, interactive = true, late = false }) {
  const ref = useEnterAnimation(delay, makeLoadScramble, late);

  if (!interactive) return <span ref={ref}>{text}</span>;

  // Only one element scrambles on hover at a time.
  const scramble = () => {
    hoverAnimation?.stop();
    hoverAnimation = animateText(ref.current, HOVER_SCRAMBLE_MS, drawHoverScramble);
  };

  return (
    <span onMouseEnter={scramble} style={{ position: 'relative', display: 'inline-block' }}>
      <span style={{ visibility: 'hidden' }}>{text}</span>
      <span ref={ref} data-scramble style={{ position: 'absolute', left: 0, top: 0 }}>{text}</span>
    </span>
  );
}

function ScrambleParagraph({ text, delay = 0, className }) {
  const ref = useEnterAnimation(delay, makeLoadScramble);
  return <p ref={ref} className={className}>{renderInline(text)}</p>;
}

// Reveals the real characters in a random order.
function makeScatterReveal() {
  const revealAt = Array.from(ASCII_ART, () => Math.random());
  return (progress, text) =>
    Array.from(text, (char, i) => (char === '\n' || progress >= revealAt[i] ? char : ' ')).join('');
}

// ─── Living portrait ──────────────────────────────
// Characters near the pointer flicker, and a soft wave crosses the portrait now and then.
const RIPPLE_CHARS = '.:-=+*#%@';
const RIPPLE_RADIUS_PX = 16;
const RIPPLE_DECAY = 0.86;
const WAVE_EVERY_MS = 9000;
const WAVE_MS = 1100;

function usePortraitRipple(ref, text) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const span = ref.current;
    const node = span.firstChild;
    const lines = text.split('\n');
    const columns = Math.max(...lines.map(line => line.length));

    // Every visible character, with its place in the text and in the grid.
    const cells = [];
    let index = 0;
    lines.forEach((line, row) => {
      for (let col = 0; col < line.length; col++, index++) {
        if (line[col] !== ' ') cells.push({ index, col, row });
      }
      index++; // the line break
    });
    const heat = new Float32Array(cells.length); // 0 = still, 1 = flickers on every frame
    let waveStartedAt = null;

    const ripple = {
      step(now) {
        // The load animation owns the text until it ends.
        for (const other of running) if (other.element === span) return;

        if (waveStartedAt !== null) {
          const progress = (now - waveStartedAt) / WAVE_MS;
          if (progress >= 1) waveStartedAt = null;
          else {
            const front = progress * (columns + 40) - 4;
            cells.forEach(({ col, row }, i) => {
              if (Math.abs(col + row * 0.35 - front) < 2) heat[i] = Math.max(heat[i], 0.45);
            });
          }
        }

        const chars = text.split('');
        let active = waveStartedAt !== null;
        for (let i = 0; i < heat.length; i++) {
          if (heat[i] < 0.03) continue;
          active = true;
          if (Math.random() < heat[i]) {
            chars[cells[i].index] = RIPPLE_CHARS[Math.floor(Math.random() * RIPPLE_CHARS.length)];
          }
          heat[i] *= RIPPLE_DECAY;
        }
        node.data = chars.join('');
        if (!active) ripple.stop();
      },
      stop() {
        running.delete(ripple);
        heat.fill(0);
        node.data = text;
      },
    };

    const onPointerMove = (event) => {
      const box = span.getBoundingClientRect();
      const cellWidth = box.width / columns;
      const cellHeight = box.height / lines.length;
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      cells.forEach(({ col, row }, i) => {
        const distance = Math.hypot((col + 0.5) * cellWidth - x, (row + 0.5) * cellHeight - y);
        if (distance < RIPPLE_RADIUS_PX) heat[i] = Math.max(heat[i], 1 - distance / RIPPLE_RADIUS_PX);
      });
      startAnimation(ripple);
    };

    const waveTimer = setInterval(() => {
      const { top, bottom } = span.getBoundingClientRect();
      if (document.hidden || bottom < 0 || top > window.innerHeight) return;
      waveStartedAt = performance.now();
      startAnimation(ripple);
    }, WAVE_EVERY_MS);

    span.addEventListener('pointermove', onPointerMove);
    return () => {
      clearInterval(waveTimer);
      span.removeEventListener('pointermove', onPointerMove);
      ripple.stop();
    };
  }, [ref, text]);
}

function ScatterReveal({ text, delay = 0 }) {
  const ref = useEnterAnimation(delay, makeScatterReveal);
  usePortraitRipple(ref, text);
  return <span ref={ref}>{text}</span>;
}

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// `returning` marks the project the visitor just came back from: its image is the landing
// point of the page transition, so it shows at once.
function ProjectThumb({ project, eager, returning }) {
  const [failed, setFailed] = useState(false);

  const hasImage = project.image && !failed;
  return (
    <div className="project-row-thumb">
      {hasImage ? (
        <ProjectImage
          src={project.image}
          alt={project.title}
          sizes="(max-width: 640px) 100vw, (max-width: 1079px) 50vw, 360px"
          eager={eager || returning}
          onError={() => setFailed(true)}
          style={returning ? { viewTransitionName: HERO_TRANSITION } : undefined}
        />
      ) : (
        <div className="project-row-thumb-placeholder">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
            <rect x="3" y="4.5" width="18" height="15" />
            <circle cx="8" cy="9.5" r="1.5" />
            <path d="M3 17l5.5-4.5 3.5 3 4-4.5 5 5" />
          </svg>
        </div>
      )}
    </div>
  );
}

// An image in a project page.
function SectionImage({ src, alt, sizes }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <ProjectImage src={src} alt={alt} sizes={sizes} onError={() => setFailed(true)} />;
}

// ─── Page transitions ─────────────────────────────
// The browser cross-fades the pages, and the image with HERO_TRANSITION travels between
// its place in the list and its place on the project page.
const HERO_TRANSITION = 'project-hero';
let finishPageTransition = null;

// Each page calls this when its first layout is ready.
function pageReady() {
  finishPageTransition?.();
  finishPageTransition = null;
}

function withPageTransition(update) {
  if (!document.startViewTransition || REDUCED_MOTION) return update();
  document.startViewTransition(() => new Promise(resolve => {
    finishPageTransition = resolve;
    setTimeout(resolve, 400);
    update();
  }));
}

let lastOpenedId = null;
const saveLastOpened = (id) => { lastOpenedId = id; };

// A small label that follows the pointer over the project list.
function CursorLabel({ listRef }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const list = listRef.current;
    const label = ref.current;
    const onMove = (event) => {
      label.style.translate = `${event.clientX + 14}px ${event.clientY + 18}px`;
      label.toggleAttribute('data-shown', Boolean(event.target.closest('.project-row')));
    };
    const onLeave = () => label.removeAttribute('data-shown');
    list.addEventListener('pointermove', onMove);
    list.addEventListener('pointerleave', onLeave);
    return () => {
      list.removeEventListener('pointermove', onMove);
      list.removeEventListener('pointerleave', onLeave);
    };
  }, [listRef]);
  return <span className="cursor-label" ref={ref} aria-hidden="true">Open →</span>;
}

const RUBIK_COLORS = ['#FF5555', '#FF9B00', '#4A90E2', '#50C878', '#FFE84D', '#FFFFFF'];

function getContrastColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 128 ? '#000' : '#fff';
}

function RubikText({ text }) {
  const [colors, setColors] = useState(() => Array(text.length).fill(null));
  const intervalRef = useRef(null);

  const startCycling = useCallback(() => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setColors(text.split('').map(() => RUBIK_COLORS[Math.floor(Math.random() * RUBIK_COLORS.length)]));
    }, 140);
  }, [text]);

  const stopCycling = useCallback(() => {
    clearInterval(intervalRef.current);
    text.split('').forEach((_, i) => {
      setTimeout(() => {
        setColors(prev => {
          const next = [...prev];
          next[i] = null;
          return next;
        });
      }, Math.random() * 400);
    });
  }, [text]);

  return (
    <span onMouseEnter={startCycling} onMouseLeave={stopCycling}>
      {text.split('').map((char, i) => (
        <span
          key={i}
          style={{
            backgroundColor: colors[i] ?? 'transparent',
            color: colors[i] ? getContrastColor(colors[i]) : 'inherit',
          }}
        >
          {char}
        </span>
      ))}
    </span>
  );
}

export default function Portfolio() {
  return (
    <Router basename={import.meta.env.BASE_URL || ''}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/project/:projectId" element={<ProjectDetailPage />} />
      </Routes>
    </Router>
  );
}

const INTERESTS = ['Interaction Design', 'Human-AI Interaction', 'Visualization', 'UX'];

// The chosen interest stays when the visitor opens a project and comes back.
let savedInterest = null;
const saveInterest = (interest) => { savedInterest = interest; };

// Where the visitor was in the project list, so "Back" returns to the same place.
let homeScrollY = 0;
const saveHomeScroll = () => { homeScrollY = window.scrollY; };

function HomePage() {
  const navigate = useNavigate();

  useEffect(() => { document.title = 'Soheil Lotfi - Portfolio'; }, []);

  useLayoutEffect(() => {
    if (homeScrollY) window.scrollTo({ top: homeScrollY, behavior: 'instant' });
    pageReady();
  }, []);

  // The intro stays in view while the projects scroll. If it is taller than the window,
  // it first scrolls to its end and then stays there.
  const headerRef = useRef(null);
  useEffect(() => {
    const header = headerRef.current;
    const place = () => {
      header.style.setProperty('--sticky-top', `${Math.min(64, window.innerHeight - header.offsetHeight - 32)}px`);
    };
    const observer = new ResizeObserver(place);
    observer.observe(header);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
    };
  }, []);

  const [interest, setInterest] = useState(() => savedInterest);
  const [tab, setTab] = useState(() => savedTab);
  const chooseTab = (name) => {
    saveTab(name);
    setTab(name);
  };
  const [returningId] = useState(() => lastOpenedId);
  const listRef = useRef(null);

  const toggleInterest = (name) => {
    const next = interest === name ? null : name;
    saveInterest(next);
    setInterest(next);
    chooseTab('Projects');
    if (!next) return;
    // The titles of the matching projects scramble once.
    requestAnimationFrame(() => {
      listRef.current.querySelectorAll('.project-row:not(.is-dimmed) .project-row-title [data-scramble]')
        .forEach(title => animateText(title, HOVER_SCRAMBLE_MS, drawHoverScramble));
    });
  };

  const openProject = (id, event) => {
    saveHomeScroll();
    // The clicked image travels to the top of the project page.
    listRef.current.querySelectorAll('img').forEach(img => { img.style.viewTransitionName = ''; });
    const image = event.currentTarget.querySelector('.project-row-thumb img');
    if (image) image.style.viewTransitionName = HERO_TRANSITION;
    withPageTransition(() => navigate(`/project/${id}`));
  };

  return (
    <div className="page home">
      <header className="site-header" ref={headerRef}>
        <h1 className="site-name"><ScrambleText text="Soheil Lotfi" delay={0} /></h1>
        <div className="site-header-top">
          <pre className="ascii-portrait"><ScatterReveal text={ASCII_ART} delay={30} /></pre>
          <p className="site-bio">
            <ScrambleText text="MSc graduate, with high honors, of " delay={40} interactive={false} />
            <a href="https://www.ip-paris.fr/" target="_blank" rel="noopener noreferrer">
              <ScrambleText text="Institut Polytechnique de Paris" delay={45} interactive={false} />
            </a>
            <ScrambleText text=", working at the intersection of HCI and AI. I study how AI is redrawing the boundaries of interaction, and how sustained AI use quietly reshapes human cognition." delay={50} interactive={false} />
          </p>
          <p className="site-bio">
            <ScrambleText text="Outside of research, I'm a former competitive " delay={60} interactive={false} /><RubikText text="speedcuber" /> <ScrambleText text="and a lifelong tennis player." delay={65} interactive={false} />
          </p>

          <section className="site-facts">
            <h2><ScrambleText text="Education" delay={70} interactive={false} /></h2>
            <Fact logo="ip-paris" role="MSc, high honors" place="Institut Polytechnique de Paris" href="https://www.ip-paris.fr/" delay={72} />
            <h2><ScrambleText text="Experience" delay={76} interactive={false} /></h2>
            <Fact logo="pixai" role="Research Engineer" place="PixAI" delay={77} />
            <Fact logo="cnrs" role="HCI Research Intern" place="LISN–CNRS" href="https://www.universite-paris-saclay.fr/laboratoires/laboratoire-interdisciplinaire-des-sciences-du-numerique-lisn" delay={78} />
            <Fact logo="telecom-paris" role="Research Engineer" place="Télécom Paris" href="https://www.telecom-paris.fr/" delay={80} />
          </section>

            <p className="site-interests">
              <ScrambleText text="*Interests: " delay={85} interactive={false} />
              {INTERESTS.map((name, i) => (
                <span key={name}>
                  {i > 0 && ', '}
                  <button type="button" className="interest" aria-pressed={interest === name} onClick={() => toggleInterest(name)}>
                    <ScrambleText text={name} delay={85 + i * 10} interactive={false} />
                  </button>
                </span>
              ))}
            </p>

          <nav className="site-links">
            <a href="https://www.linkedin.com/in/soheil-lotfi" target="_blank" rel="noopener noreferrer">
              <ScrambleText text="LinkedIn ↗" delay={120} />
            </a>
            <span className="site-links-sep">·</span>
            <ContactLink />
          </nav>
        </div>
      </header>

      <main>
        <div className="projects-heading tabs" role="tablist">
          {TABS.map(name => (
            <button key={name} type="button" role="tab" className="tab" aria-selected={tab === name} onClick={() => chooseTab(name)}>
              <ScrambleText text={name} delay={100} />
              <span className="tab-count">{name === 'Projects' ? projects.length : publications.length}</span>
            </button>
          ))}
        </div>

        <ol className="publication-list" hidden={tab !== 'Publications'}>
          {publications.map(publication => <Publication key={publication.title} publication={publication} />)}
        </ol>

        <ul className="project-list" ref={listRef} hidden={tab !== 'Projects'}>
          {projects.map((project, i) => (
            <ProjectRow key={project.id} project={project} dimmed={interest !== null && !project.interests.includes(interest)} returning={project.id === returningId} onClick={(event) => openProject(project.id, event)} baseDelay={100 + i * 40} eager={i < 3} />
          ))}
        </ul>
        <CursorLabel listRef={listRef} />
      </main>
    </div>
  );
}

// One line of Education or Experience: a small logo, the role and the place.
function Fact({ logo, role, place, href, delay }) {
  const name = <ScrambleText text={place} delay={delay} interactive={false} />;
  return (
    <p className="fact">
      <img className="fact-logo" src={getImageUrl(`images/logos/${logo}.png`)} alt="" width="20" height="20" />
      <span>
        <span className="role"><ScrambleText text={`${role}, `} delay={delay} interactive={false} /></span>
        {href ? <a href={href} target="_blank" rel="noopener noreferrer">{name}</a> : name}
      </span>
    </p>
  );
}

const EMAIL = 'soheil.lotfi@ip-paris.fr';

// A mailto link does nothing when the visitor has no mail app set up.
// So a click also copies the address and shows it.
function ContactLink() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = () => {
    navigator.clipboard?.writeText(EMAIL).catch(() => {});
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 4000);
  };

  return (
    <>
      <a href={`mailto:${EMAIL}`} onClick={onClick}><ScrambleText text="Contact" delay={140} /></a>
      <span className="contact-note" role="status">{copied && `${EMAIL} (copied)`}</span>
    </>
  );
}

const MY_NAME = 'Soheil Lotfi';
const TABS = publications.length > 0 ? ['Projects', 'Publications'] : ['Projects'];
// The chosen tab stays when the visitor comes back from a project.
let savedTab = 'Projects';
function saveTab(name) { savedTab = name; }

function Publication({ publication }) {
  const { title, authors, venue, year, doi, url, summary, image } = publication;
  const link = url || (doi && `https://doi.org/${doi}`);
  return (
    <li className={image ? 'publication has-image' : 'publication'}>
      {image && (
        <div className="publication-image">
          <ProjectImage src={image} alt="" sizes="(max-width: 640px) 100vw, 280px" />
        </div>
      )}
      <span className="publication-year"><ScrambleText text={String(year)} delay={92} interactive={false} /></span>
      <div>
        <h3 className="publication-title">
          {link
            ? <a href={link} target="_blank" rel="noopener noreferrer"><ScrambleText text={`${title} ↗`} delay={92} /></a>
            : <ScrambleText text={title} delay={92} interactive={false} />}
        </h3>
        <p className="publication-authors">
          {authors.map((author, i) => (
            <span key={author}>
              {author === MY_NAME ? <strong>{author}</strong> : author}
              {i < authors.length - 1 && ', '}
            </span>
          ))}
        </p>
        <p className="publication-venue"><ScrambleText text={venue} delay={96} interactive={false} /></p>
        {summary && <p className="publication-summary">{summary}</p>}
      </div>
    </li>
  );
}

function ProjectRow({ project, dimmed, returning, onClick, baseDelay, eager }) {
  // The title is a real link: it works with the keyboard and opens in a new tab with Cmd/Ctrl-click.
  const onLinkClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) event.stopPropagation();
    else event.preventDefault();
  };

  return (
    <li className={dimmed ? 'project-row is-dimmed' : 'project-row'} onClick={onClick}>
      <ProjectThumb project={project} eager={eager} returning={returning} />
      <div className="project-row-info">
        <div className="project-row-top">
          <a className="project-row-title" href={`${BASE_URL}project/${project.id}`} onClick={onLinkClick}>
            <ScrambleText text={project.title} delay={baseDelay} />
          </a>
          <span className="project-row-year"><ScrambleText text={String(project.year)} delay={baseDelay} interactive={false} /></span>
        </div>
        <p className="project-row-subtitle"><ScrambleText text={project.subtitle} delay={baseDelay} interactive={false} /></p>
        <p className="project-row-tags"><ScrambleText text={project.tags.join(' · ')} delay={baseDelay} interactive={false} /></p>
      </div>
    </li>
  );
}

// The list of sections beside a project; it marks the section that is being read.
function ProjectOutline({ sections }) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setActive(Number(entry.target.dataset.section));
      });
    }, { rootMargin: '-15% 0px -70% 0px' });
    document.querySelectorAll('[data-section]').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [sections]);

  const jumpTo = (index) => {
    document.querySelector(`[data-section="${index}"]`).scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav className="project-outline" aria-label="Sections">
      <ol>
        {sections.map((section, i) => section.heading && (
          <li key={i}>
            <button type="button" aria-current={active === i ? 'true' : undefined} onClick={() => jumpTo(i)}>
              {section.heading}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const project = projects.find(p => p.id === parseInt(projectId));

  useLayoutEffect(() => {
    if (!project) pageReady();
  }, [project]);

  if (!project) {
    return (
      <div className="page">
        <button className="back-link" onClick={() => navigate('/')}><ScrambleText text="← Back" /></button>
        <p>Project not found.</p>
      </div>
    );
  }
  // The key gives each project a fresh page, so the load animation plays again.
  return <ProjectPage key={project.id} project={project} />;
}

function ProjectPage({ project }) {
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);

  const index = projects.indexOf(project);
  const previous = projects[index - 1];
  const next = projects[index + 1];

  const goHome = useCallback(() => withPageTransition(() => navigate('/')), [navigate]);
  const goTo = useCallback((other) => withPageTransition(() => navigate(`/project/${other.id}`)), [navigate]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    saveLastOpened(project.id);
    pageReady();
  }, [project]);

  useEffect(() => {
    document.title = `${project.title} - Soheil Lotfi`;
  }, [project]);

  // Arrow keys move between projects; Escape goes back to the list.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'Escape') goHome();
      else if (event.key === 'ArrowLeft' && previous) goTo(previous);
      else if (event.key === 'ArrowRight' && next) goTo(next);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goHome, goTo, previous, next]);

  const onProjectLink = (other) => (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    goTo(other);
  };

  return (
    <div className="page project">
      <aside className="project-aside">
        <button className="back-link" onClick={goHome}><ScrambleText text="← Back" delay={0} /></button>
        {project.sections && <ProjectOutline sections={project.sections} />}
        <p className="project-keys">← → other projects<br />esc back to the list</p>
      </aside>

      <article className="project-article">
        <header className="project-article-header">
          <p className="project-article-meta"><ScrambleText text={`${project.year} · ${project.tags.join(' · ')}`} delay={20} interactive={false} /></p>
          <h1 className="project-article-title"><ScrambleText text={project.title} delay={40} interactive={false} /></h1>
          <p className="project-article-subtitle"><ScrambleText text={project.subtitle} delay={70} interactive={false} /></p>
        </header>

        {project.image && !imageError && (
          <div className="project-article-image">
            <ProjectImage
              src={project.image}
              alt={project.title}
              sizes="(max-width: 640px) 100vw, 560px"
              eager
              onError={() => setImageError(true)}
              style={{ viewTransitionName: HERO_TRANSITION }}
            />
          </div>
        )}

        <div className="project-article-body">
          {project.sections ? (
            project.sections.map((s, i) => {
              const d = 100 + i * 60;
              return (
                <div key={i} className="project-section" data-section={s.heading ? i : undefined}>
                  {s.heading && <h2 className="project-section-heading"><ScrambleText text={s.heading} delay={d} interactive={false} late /></h2>}
                  {s.subheading && <h3 className="project-section-subheading"><ScrambleText text={s.subheading} delay={d + 15} interactive={false} late /></h3>}
                  {s.body && s.body.split('\n\n').map((para, j) => (
                    <ScrambleParagraph key={j} text={para} delay={d + 30 + j * 30} />
                  ))}
                  {s.image && (
                    <div className="project-section-image">
                      <SectionImage src={s.image} alt={s.heading || ''} sizes="(max-width: 640px) 100vw, 560px" />
                      {s.caption && <ScrambleParagraph text={s.caption} delay={d + 50} className="project-section-caption" />}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            project.description.split('\n\n').map((para, i) => (
              <ScrambleParagraph key={i} text={para} delay={100 + i * 40} />
            ))
          )}
        </div>

        {(project.repo || project.notion || project.weblog) && (
          <div className="project-article-links">
            {project.repo && (
              <a href={project.repo} target="_blank" rel="noopener noreferrer">
                <ScrambleText text="View on GitHub ↗" delay={100} />
              </a>
            )}
            {project.weblog && (
              <a href={project.weblog} target="_blank" rel="noopener noreferrer">
                <ScrambleText text="Our Course Weblog ↗" delay={100} />
              </a>
            )}
            {project.notion && (
              <a href={project.notion} target="_blank" rel="noopener noreferrer">
                <ScrambleText text="View Case Study ↗" delay={120} />
              </a>
            )}
          </div>
        )}

        <nav className="project-next" aria-label="Other projects">
          {previous ? (
            <a href={`${BASE_URL}project/${previous.id}`} onClick={onProjectLink(previous)}>
              <span>← Previous</span>
              <ScrambleText text={previous.title} />
            </a>
          ) : <span />}
          {next && (
            <a href={`${BASE_URL}project/${next.id}`} onClick={onProjectLink(next)}>
              <span>Next →</span>
              <ScrambleText text={next.title} />
            </a>
          )}
        </nav>
      </article>
    </div>
  );
}
