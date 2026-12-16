import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from 'react-router-dom'
import './index.css';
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
function ProjectImage({ src, alt, sizes, eager = false, onError }) {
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
function animateText(element, duration, draw) {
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

function startEntering() {
  const batch = entering;
  entering = [];
  const visible = batch.filter(({ element }) => {
    const { top, bottom } = element.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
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
function useEnterAnimation(delay, makeDraw) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (delay == null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const entry = { element: ref.current, delay, draw: makeDraw() };
    if (entering.push(entry) === 1) queueMicrotask(startEntering);
    return () => {
      entering = entering.filter(other => other !== entry);
      clearTimeout(entry.timer);
      entry.animation?.stop();
      entry.element.style.visibility = '';
    };
  }, [delay, makeDraw]);
  return ref;
}

const makeLoadScramble = () => drawLoadScramble;
let hoverAnimation = null;

function ScrambleText({ text, delay, interactive = true }) {
  const ref = useEnterAnimation(delay, makeLoadScramble);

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

  useLayoutEffect(() => {
    if (homeScrollY) window.scrollTo({ top: homeScrollY, behavior: 'instant' });
  }, []);

  const [interest, setInterest] = useState(() => savedInterest);
  const listRef = useRef(null);

  const toggleInterest = (name) => {
    const next = interest === name ? null : name;
    saveInterest(next);
    setInterest(next);
    if (!next) return;
    // The titles of the matching projects scramble once.
    requestAnimationFrame(() => {
      listRef.current.querySelectorAll('.project-row:not(.is-dimmed) .project-row-title [data-scramble]')
        .forEach(title => animateText(title, HOVER_SCRAMBLE_MS, drawHoverScramble));
    });
  };

  const openProject = (id) => {
    saveHomeScroll();
    navigate(`/project/${id}`);
  };

  return (
    <div className="page">
      <header className="site-header">
        <h1 className="site-name"><ScrambleText text="Soheil Lotfi" delay={0} /></h1>
        <div className="site-header-top">
          <pre className="ascii-portrait"><ScatterReveal text={ASCII_ART} delay={30} /></pre>
          <p className="site-bio">
            <ScrambleText text="MSc graduate, with high honors, of " delay={40} interactive={false} />
            <a href="https://www.ip-paris.fr/" target="_blank" rel="noopener noreferrer">
              <ScrambleText text="Institut Polytechnique de Paris" delay={45} interactive={false} />
            </a>{' '}
            <ScrambleText text="— working at the intersection of HCI and AI. My research interests center on two threads: how AI is redrawing the boundaries of interaction — as more tasks get delegated to models, where does the human role go, and how do we design for that shift — and how sustained AI use quietly reshapes human cognition, and whether we can design systems that push back against that. I did my research internship at " delay={50} interactive={false} />
            <a href="https://www.lisn.upsaclay.fr/" target="_blank" rel="noopener noreferrer">
              <ScrambleText text="LISN–CNRS" delay={55} interactive={false} />
            </a>
            <ScrambleText text=", working on a collaborative AI platform for French Sign Language with the Deaf community." delay={60} interactive={false} />
            <br /><ScrambleText text="Outside of research, I'm a former competitive " delay={65} interactive={false} /><RubikText text="speedcuber" /> <ScrambleText text="and a lifelong tennis player." delay={75} interactive={false} />
          </p><br />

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
            <br />

          <nav className="site-links">
            <a href="https://www.linkedin.com/in/soheil-lotfi" target="_blank" rel="noopener noreferrer">
              <ScrambleText text="LinkedIn ↗" delay={120} />
            </a>
            <span className="site-links-sep">·</span>
            <a href="mailto:soheil.lotfi@ip-paris.fr"><ScrambleText text="Contact" delay={140} /></a>
          </nav>
        </div>
      </header>

      <main>
        <h2 className="projects-heading"><ScrambleText text="Projects" delay={100} /></h2>

        <ul className="project-list" ref={listRef}>
          {projects.map((project, i) => (
            <ProjectRow key={project.id} project={project} dimmed={interest !== null && !project.interests.includes(interest)} onClick={() => openProject(project.id)} baseDelay={100 + i * 40} eager={i < 3} />
          ))}
        </ul>
      </main>
    </div>
  );
}

function ProjectRow({ project, dimmed, onClick, baseDelay, eager }) {
  const [imageError, setImageError] = useState(false);

  return (
    <li className={dimmed ? 'project-row is-dimmed' : 'project-row'} onClick={onClick}>
      <div className="project-row-thumb">
        {imageError || !project.image ? (
          <div className="project-row-thumb-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
              <rect x="3" y="4.5" width="18" height="15" />
              <circle cx="8" cy="9.5" r="1.5" />
              <path d="M3 17l5.5-4.5 3.5 3 4-4.5 5 5" />
            </svg>
          </div>
        ) : (
          <ProjectImage
            src={project.image}
            alt={project.title}
            sizes="(max-width: 640px) 100vw, 215px"
            eager={eager}
            onError={() => setImageError(true)}
          />
        )}
      </div>
      <div className="project-row-info">
        <div className="project-row-top">
          <span className="project-row-title"><ScrambleText text={project.title} delay={baseDelay} /></span>
          <span className="project-row-year"><ScrambleText text={String(project.year)} delay={baseDelay} interactive={false} /></span>
        </div>
        <p className="project-row-subtitle"><ScrambleText text={project.subtitle} delay={baseDelay} interactive={false} /></p>
        <p className="project-row-tags"><ScrambleText text={project.tags.join(' · ')} delay={baseDelay} interactive={false} /></p>
      </div>
    </li>
  );
}

function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);

  const project = projects.find(p => p.id === parseInt(projectId));

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [projectId]);

  if (!project) {
    return (
      <div className="page">
        <button className="back-link" onClick={() => navigate('/')}><ScrambleText text="← Back" /></button>
        <p>Project not found.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="back-link" onClick={() => navigate('/')}><ScrambleText text="← Back" delay={0} /></button>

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
            />
          </div>
        )}

        <div className="project-article-body">
          {project.sections ? (
            project.sections.map((s, i) => {
              const d = 100 + i * 60;
              return (
                <div key={i} className="project-section">
                  {s.heading && <h2 className="project-section-heading"><ScrambleText text={s.heading} delay={d} interactive={false} /></h2>}
                  {s.subheading && <h3 className="project-section-subheading"><ScrambleText text={s.subheading} delay={d + 15} interactive={false} /></h3>}
                  {s.body && s.body.split('\n\n').map((para, j) => (
                    <ScrambleParagraph key={j} text={para} delay={d + 30 + j * 30} />
                  ))}
                  {s.image && (
                    <div className="project-section-image">
                      <ProjectImage src={s.image} alt={s.heading || ''} sizes="(max-width: 640px) 100vw, 560px" />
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
      </article>
    </div>
  );
}
