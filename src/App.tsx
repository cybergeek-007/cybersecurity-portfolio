import { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import {
  Github, Linkedin, Mail, ArrowUpRight, Send, Download, Shield, Trophy, ChevronDown,
} from 'lucide-react';
import HackerTerminal from './components/HackerTerminal';
import ResumeModal from './components/ResumeModal';
import { useVisitorTracking } from './hooks/useVisitorTracking';
import { useDynamicTitle, useKonamiCode, useMatrixRain } from './hooks/useEasterEggs';

// ─── Data ────────────────────────────────────────────────────────────────────

const ROLES = ['Security Researcher', 'Penetration Tester', 'Bug Hunter', 'CTF Player', 'Tool Builder'];

const TOOLS = [
  'burp suite', 'nmap', 'metasploit', 'python', 'wireshark', 'sqlmap',
  'owasp zap', 'nuclei', 'ghidra', 'nikto', 'gobuster', 'hydra',
  'john the ripper', 'hashcat', 'netcat', 'ffuf', 'dirsearch', 'amass',
  'httpx', 'katana', 'subfinder', 'masscan',
];

const CTFS = [
  {
    name: 'MythX: An Endgame Protocol',
    badge: '9th / 272 teams',
    year: '2026',
    detail: '25/50 challenges solved, 6,950 points, top 3.3% nationally. Full write-up published.',
  },
  {
    name: 'Black Hat India CTF 2026',
    badge: '28th worldwide',
    year: '2026',
    detail: '24-hour online CTF on CTF7 platform. Competed with team pWn5tars.',
  },
  {
    name: 'CREST CTF 2026 — Operation Ghost Mantis',
    badge: 'Competitor',
    year: '2026',
    detail: 'Competed in CREST\'s offensive security challenge.',
  },
  {
    name: 'VishwaCTF',
    badge: 'Competitor',
    year: '2026',
    detail: 'Solved "Ride the Wave" — OpenCV steganography with dot-coordinate decoding.',
  },
  {
    name: 'ZeroDay Heist CTF',
    badge: 'Competitor',
    year: '2026',
    detail: 'Participated in multi-category CTF challenges.',
  },
  {
    name: 'Oblivion CTF 2026 — IIT Ropar',
    badge: 'Competitor',
    year: '2026',
    detail: 'Competed on Unstop platform, Dec 2026.',
  },
];

const SKILLS = [
  { title: 'Web App Security', items: ['sql injection', 'xss', 'csrf', 'ssrf', 'xxe', 'idor', 'owasp top 10'] },
  { title: 'Network & Infra', items: ['port scanning', 'enumeration', 'exploitation', 'privesc', 'packet analysis', 'mitm'] },
  { title: 'API & Cloud', items: ['rest api testing', 'graphql', 'oauth/jwt', 's3 buckets', 'iam misconfig', 'cloud security'] },
  { title: 'Tools', items: ['burp suite', 'nmap', 'metasploit', 'owasp zap', 'wireshark', 'sqlmap', 'nuclei', 'ghidra'] },
  { title: 'Development', items: ['python', 'typescript', 'c++', 'java', 'bash', 'react', 'node.js', 'linux'] },
  { title: 'Frameworks', items: ['owasp top 10', 'mitre att&ck', 'nist', 'ine/cve', 'ptes'] },
];

const PROCESS = [
  { title: 'Scoping', desc: 'Define scope, rules of engagement, authorization boundaries, and testing windows.' },
  { title: 'Recon', desc: 'Map attack surface through passive and active recon. OSINT, endpoint discovery, tech fingerprinting.' },
  { title: 'Vuln Assessment', desc: 'Systematic identification using automated scanners, manual testing, and custom tooling.' },
  { title: 'Exploitation', desc: 'Controlled exploitation with detailed logging. Demonstrate real-world impact without causing damage.' },
  { title: 'Post-Exploitation', desc: 'Lateral movement, privilege escalation, persistence assessment. How deep can it go?' },
  { title: 'Reporting', desc: 'Executive summaries, technical details, CVSS scoring, and prioritized remediation steps.' },
];

// ─── Animated Components ─────────────────────────────────────────────────────

function RotatingRole() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI(n => (n + 1) % ROLES.length), 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="inline-block overflow-hidden h-[1.15em] align-bottom relative">
      <AnimatePresence mode="wait">
        <motion.span key={i}
          className="inline-block text-red-600"
          initial={{ y: '110%', rotateX: -40, opacity: 0 }}
          animate={{ y: 0, rotateX: 0, opacity: 1 }}
          exit={{ y: '-110%', rotateX: 40, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
          {ROLES[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Marquee() {
  const items = [...TOOLS, ...TOOLS];
  return (
    <div className="marquee-wrap">
      <div className="marquee-track">
        {items.map((t, i) => (
          <span key={i} className="flex items-center gap-3 text-zinc-500 text-sm font-['Space_Grotesk'] font-medium whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 opacity-50 flex-shrink-0" />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function Reveal({ children, className = '', id, delay = 0 }: {
  children: React.ReactNode; className?: string; id?: string; delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  return (
    <motion.div ref={ref} id={id} className={className}
      initial={{ opacity: 0, y: 60 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <span className="w-8 h-px bg-red-600" />
      <span className="text-red-600 text-[11px] font-mono tracking-[0.15em] uppercase">{children}</span>
    </div>
  );
}

function CountUp({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1500;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target]);

  return <span ref={ref}>{val}{suffix}</span>;
}

// ─── Main App ────────────────────────────────────────────────────────────────

export default function App() {
  const portalDone = true;
  const [menuOpen, setMenuOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOp = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const matrixRain = useMatrixRain();
  useKonamiCode(matrixRain.trigger);
  useDynamicTitle();
  useVisitorTracking();

  const NAV = [
    { href: '#about', label: 'About' },
    { href: '#recognition', label: 'Recognition' },
    { href: '#ctfs', label: 'CTFs' },
    { href: '#skills', label: 'Arsenal' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <>
      <HackerTerminal />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

      {/* ─── Nav ──────────────────────────────────────────────────────────── */}
      <motion.nav
        className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-black/80 border-b border-zinc-800/40"
        initial={{ y: -60 }}
        animate={portalDone ? { y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-14">
          <a href="#hero" className="font-['Space_Grotesk'] font-bold text-lg tracking-tight">
            RG<span className="text-red-600">.</span>
          </a>
          <div className="hidden md:flex items-center gap-8">
            {NAV.map(l => (
              <a key={l.href} href={l.href} className="text-[13px] text-zinc-500 hover:text-white transition-colors duration-300">{l.label}</a>
            ))}
            <button onClick={() => setResumeOpen(true)}
              className="text-[13px] font-medium text-black bg-white px-4 py-1.5 rounded-full hover:bg-zinc-200 transition-colors flex items-center gap-1.5">
              <Download className="w-3 h-3" /> Resume
            </button>
          </div>
          <button className="md:hidden text-zinc-500 text-sm" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? '✕' : 'Menu'}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden border-t border-zinc-800/40">
              <div className="px-6 py-4 flex flex-col gap-4">
                {NAV.map(l => (
                  <a key={l.href} href={l.href}
                    onClick={(e) => {
                      e.preventDefault();
                      setMenuOpen(false);
                      const id = l.href.slice(1);
                      requestAnimationFrame(() => {
                        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        history.replaceState(null, '', l.href);
                      });
                    }}
                    className="text-sm text-zinc-400 hover:text-white py-2">{l.label}</a>
                ))}
                <button onClick={() => { setResumeOpen(true); setMenuOpen(false); }}
                  className="text-sm text-left text-zinc-400 hover:text-white py-2">Resume</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <main>
        {/* ─── HERO — full viewport ───────────────────────────────────────── */}
        <motion.section ref={heroRef} id="hero" style={{ y: heroY, opacity: heroOp }}
          className="section-full relative min-h-screen">
          <div className="section-inner">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={portalDone ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}>

              <div className="flex items-center gap-3 mb-8">
                <span className="text-sm text-zinc-500 font-mono">Ritesh Guleria</span>
                <span className="text-zinc-800">·</span>
                <span className="inline-flex items-center gap-2 text-xs text-zinc-500">
                  <span className="pulse-dot" /> Open for work
                </span>
              </div>

              <h1 className="font-['Space_Grotesk'] font-extrabold text-[clamp(2rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.04em] mb-8">
                <span className="block text-white">I break things</span>
                <span className="block text-white">to make them</span>
                <span className="block break-words"><RotatingRole /><span className="text-zinc-800">.</span></span>
              </h1>

              <motion.p className="max-w-lg text-zinc-500 text-base sm:text-lg leading-relaxed mb-10"
                initial={{ opacity: 0, y: 20 }}
                animate={portalDone ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.7 }}>
                Building AI-driven pentest pipelines, hunting vulnerabilities in production systems,
                and competing in CTFs worldwide. Security researcher from India.
              </motion.p>

              <motion.div className="flex flex-wrap items-center gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={portalDone ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.9 }}>
                <a href="#ctfs"
                  className="inline-flex items-center gap-2 bg-white text-black px-5 py-2.5 rounded-full text-sm font-medium hover:bg-zinc-200 transition-colors">
                  View work <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a href="#contact"
                  className="inline-flex items-center gap-2 border border-zinc-800 text-zinc-400 px-5 py-2.5 rounded-full text-sm hover:border-zinc-600 hover:text-white transition-colors">
                  Get in touch
                </a>
                <button onClick={() => setResumeOpen(true)}
                  className="inline-flex items-center gap-2 border border-zinc-800 text-zinc-400 px-5 py-2.5 rounded-full text-sm hover:border-zinc-600 hover:text-white transition-colors">
                  <Download className="w-3.5 h-3.5" /> Resume
                </button>
              </motion.div>

              <motion.div className="flex items-center gap-2.5 mt-8"
                initial={{ opacity: 0 }}
                animate={portalDone ? { opacity: 1 } : {}}
                transition={{ duration: 0.5, delay: 1.1 }}>
                <a href="https://github.com/cybergeek-007" target="_blank" rel="noopener noreferrer" className="social-ring">
                  <Github className="w-4 h-4" /></a>
                <a href="https://www.linkedin.com/in/riteshguleria007" target="_blank" rel="noopener noreferrer" className="social-ring">
                  <Linkedin className="w-4 h-4" /></a>
                <a href="mailto:ritesh127.0.0.1@gmail.com" className="social-ring">
                  <Mail className="w-4 h-4" /></a>
              </motion.div>
            </motion.div>
          </div>

          <motion.div className="absolute bottom-8 left-1/2 -translate-x-1/2"
            animate={{ y: [0, 8, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}>
            <ChevronDown className="w-5 h-5 text-zinc-700" />
          </motion.div>
        </motion.section>

        {/* ─── Marquee ────────────────────────────────────────────────────── */}
        <Marquee />

        {/* ─── STATEMENT — full viewport ──────────────────────────────────── */}
        <section className="section-full">
          <div className="section-inner">
            <Reveal>
              <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(2rem,6vw,5.5rem)] leading-[1.05] tracking-[-0.03em]">
                I find vulnerabilities<br />
                <span className="text-red-600">before attackers do,</span><br />
                and judge it by <span className="text-zinc-600">impact.</span>
              </h2>
            </Reveal>
          </div>
        </section>

        <div className="crosshair-line" />

        {/* ─── ABOUT — full viewport ──────────────────────────────────────── */}
        <section id="about" className="section-full">
          <div className="section-inner">
            <Reveal><Label>About</Label></Reveal>

            <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
              <div className="lg:col-span-7">
                <Reveal>
                  <p className="text-zinc-300 text-base sm:text-lg leading-relaxed mb-5">
                    Pursuing a <span className="text-white font-medium">B.Tech in CSE (Cyber Security)</span> at
                    Chitkara University, with a minor from <span className="text-white font-medium">IIT Mandi</span>.
                    My work sits at the intersection of offensive security, automation, and tool development.
                  </p>
                </Reveal>
                <Reveal delay={0.1}>
                  <p className="text-zinc-500 text-sm sm:text-base leading-relaxed mb-5">
                    I build tools that automate what I do manually — from AI-driven pentest pipelines
                    to supply chain auditors and phishing forensics platforms. When I'm not writing
                    exploit code, I'm competing in CTFs or hunting vulnerabilities.
                  </p>
                </Reveal>
                <Reveal delay={0.15}>
                  <p className="text-zinc-500 text-sm sm:text-base leading-relaxed">
                    Methodology follows OWASP and MITRE ATT&CK frameworks. Every test is
                    authorized, documented, and aimed at making systems genuinely harder to break.
                    Ethics first, always.
                  </p>
                </Reveal>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-8 sm:gap-10">
                <Reveal delay={0.1}>
                  <div className="font-['Space_Grotesk'] font-extrabold text-[clamp(3rem,7vw,5rem)] tracking-[-0.03em] text-white leading-none">
                    <CountUp target={300} suffix="+" />
                  </div>
                  <div className="text-zinc-600 text-xs font-mono mt-1">TryHackMe rooms completed</div>
                </Reveal>
                <Reveal delay={0.2}>
                  <div className="font-['Space_Grotesk'] font-extrabold text-[clamp(3rem,7vw,5rem)] tracking-[-0.03em] text-white leading-none">
                    6 CTFs<span className="text-red-600">.</span>
                  </div>
                  <div className="text-zinc-600 text-xs font-mono mt-1">competed worldwide</div>
                </Reveal>
                <Reveal delay={0.3}>
                  <div className="font-['Space_Grotesk'] font-extrabold text-[clamp(3rem,7vw,5rem)] tracking-[-0.03em] text-white leading-none">
                    Top 1%
                  </div>
                  <div className="text-zinc-600 text-xs font-mono mt-1">global ranking</div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        <div className="crosshair-line" />

        {/* ─── STATEMENT 2 ────────────────────────────────────────────────── */}
        <section className="section-full">
          <div className="section-inner">
            <Reveal>
              <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(2rem,6vw,5.5rem)] leading-[1.05] tracking-[-0.03em]">
                Hack first,<br />
                <span className="text-zinc-600">then secure.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-2xl text-zinc-500 text-base sm:text-lg leading-relaxed">
                Offensive security isn't about breaking things for fun. It's how I judge hierarchy,
                risk surface, and whether a system actually holds up under pressure.
              </p>
            </Reveal>
          </div>
        </section>

        <div className="crosshair-line" />

        {/* ─── RECOGNITION — full viewport ────────────────────────────────── */}
        <section id="recognition" className="section-full">
          <div className="section-inner">
            <Reveal><Label>Recognition</Label></Reveal>
            <Reveal>
              <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(2rem,5vw,3.5rem)] tracking-[-0.03em] mb-10">
                Hall of Fame
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <a href="https://mailsuite.com/en/responsible-vulnerability" target="_blank" rel="noopener noreferrer"
                className="list-row group cursor-pointer">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-red-600/10 flex items-center justify-center flex-shrink-0">
                    <Trophy className="w-4 h-4 text-red-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="row-title truncate">Mailsuite</div>
                    <div className="text-zinc-600 text-xs mt-0.5">Responsible Vulnerability Disclosure</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 row-arrow flex-shrink-0" />
              </a>
            </Reveal>
          </div>
        </section>

        <div className="crosshair-line" />

        {/* ─── CTFS — full viewport ───────────────────────────────────────── */}
        <section id="ctfs" className="section-full">
          <div className="section-inner">
            <Reveal><Label>Competitions</Label></Reveal>
            <Reveal>
              <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(2rem,5vw,3.5rem)] tracking-[-0.03em] mb-10">
                CTFs & Hackathons
              </h2>
            </Reveal>

            {CTFS.map((ctf, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <div className="list-row">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="row-title">{ctf.name}</span>
                      {ctf.badge !== 'Competitor' && (
                        <span className="pill text-red-500 border-red-600/30 text-[10px]">{ctf.badge}</span>
                      )}
                    </div>
                    <div className="text-zinc-600 text-xs mt-1 line-clamp-1">{ctf.detail}</div>
                  </div>
                  <span className="text-zinc-600 text-xs font-mono flex-shrink-0 ml-4">{ctf.year}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <div className="crosshair-line" />

        {/* ─── SKILLS — editorial split layout ────────────────────────────── */}
        <section id="skills" className="section-full">
          <div className="section-inner">
            <Reveal><Label>Arsenal</Label></Reveal>
            <Reveal>
              <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(2rem,5vw,3.5rem)] tracking-[-0.03em] mb-12">
                Skills & Tooling
              </h2>
            </Reveal>

            <div className="border-t border-zinc-800">
              {SKILLS.map((cat, i) => (
                <Reveal key={i} delay={i * 0.05}>
                  <div className="group grid grid-cols-12 gap-4 sm:gap-6 py-6 sm:py-8 border-b border-zinc-800 transition-colors hover:bg-red-600/[0.02]">
                    <div className="col-span-12 lg:col-span-5 flex items-start gap-4">
                      <span className="font-mono text-xs text-red-600 pt-2">0{i + 1}</span>
                      <h3 className="font-['Space_Grotesk'] font-bold text-white text-xl sm:text-2xl md:text-3xl tracking-[-0.02em] leading-tight group-hover:text-red-500 transition-colors">
                        {cat.title}
                      </h3>
                    </div>
                    <div className="col-span-12 lg:col-span-7 flex flex-wrap gap-2 items-start">
                      {cat.items.map((item, j) => (
                        <span key={j} className="pill">{item}</span>
                      ))}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <div className="crosshair-line" />

        {/* ─── EDUCATION — full viewport ──────────────────────────────────── */}
        <section id="education" className="section-full">
          <div className="section-inner">
            <Reveal><Label>Background</Label></Reveal>
            <Reveal>
              <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(2rem,5vw,3.5rem)] tracking-[-0.03em] mb-10">
                Education & Certs
              </h2>
            </Reveal>

            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
              <div className="space-y-6">
                <Reveal>
                  <h3 className="font-['Space_Grotesk'] font-bold text-white text-lg">B.E in CSE (Cyber Security)</h3>
                  <div className="text-zinc-500 text-sm">Chitkara University</div>
                  <div className="text-zinc-700 text-xs font-mono mt-1">2022 — 2027</div>
                </Reveal>
                <Reveal delay={0.1}>
                  <h3 className="font-['Space_Grotesk'] font-bold text-white text-lg">Minor in CSE & Advanced Technologies</h3>
                  <div className="text-zinc-500 text-sm">IIT Mandi</div>
                  <div className="text-zinc-700 text-xs font-mono mt-1">2024 — 2025</div>
                </Reveal>
              </div>

              <div>
                {[
                  { name: 'Jr Penetration Tester', org: 'TryHackMe', year: '2025' },
                  { name: 'Google Cybersecurity Certificate', org: 'Google', year: '2024' },
                  { name: 'Ethical Hacking Certificate', org: 'NPTEL', year: '2024' },
                  { name: 'Azure Cloud Fundamentals', org: 'Microsoft SSE', year: '2024' },
                ].map((cert, i) => (
                  <Reveal key={i} delay={i * 0.06}>
                    <div className="list-row">
                      <div className="min-w-0">
                        <div className="text-white font-medium text-sm truncate">{cert.name}</div>
                        <div className="text-zinc-700 text-xs">{cert.org}</div>
                      </div>
                      <span className="text-zinc-600 text-xs font-mono flex-shrink-0 ml-4">{cert.year}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="crosshair-line" />

        {/* ─── PROCESS — full viewport ────────────────────────────────────── */}
        <section className="section-full">
          <div className="section-inner">
            <Reveal><Label>Process</Label></Reveal>
            <Reveal>
              <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(2rem,5vw,3.5rem)] tracking-[-0.03em] mb-10">
                How I Work
              </h2>
            </Reveal>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PROCESS.map((step, i) => (
                <Reveal key={i} delay={i * 0.05}>
                  <div className="card">
                    <h3 className="font-['Space_Grotesk'] font-bold text-white text-sm mb-2">{step.title}</h3>
                    <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed">{step.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.3}>
              <div className="mt-4 card border-red-600/15">
                <div className="flex items-start gap-3">
                  <Shield className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-['Space_Grotesk'] font-bold text-white text-sm mb-1">Ethics & Legality</h3>
                    <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed">
                      All testing is conducted with explicit written authorization. I practice responsible
                      disclosure and comply with all relevant laws. No exceptions.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <div className="crosshair-line" />

        {/* ─── CONTACT — full viewport ────────────────────────────────────── */}
        <section id="contact" className="section-full">
          <div className="section-inner">
            <Reveal><Label>Contact</Label></Reveal>
            <Reveal>
              <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(2.5rem,6vw,5rem)] tracking-[-0.03em] mb-4">
                Let's talk<span className="text-red-600">.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="text-zinc-500 text-base sm:text-lg mb-6 max-w-xl leading-relaxed">
                Open to penetration testing engagements, security research collaborations,
                and opportunities where I can break things professionally.
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <a href="mailto:ritesh127.0.0.1@gmail.com"
                className="inline-block font-['Space_Grotesk'] font-bold text-xl sm:text-2xl md:text-3xl text-white hover:text-red-600 transition-colors tracking-tight break-all">
                ritesh127.0.0.1@gmail.com
              </a>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="flex flex-wrap gap-2 mt-6 mb-8">
                {['security research', 'penetration testing', 'bug bounty', 'ctf teams'].map((t, i) => (
                  <span key={i} className="pill">{t}</span>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.25}>
              <div className="flex items-center gap-2.5 mb-10">
                <a href="https://github.com/cybergeek-007" target="_blank" rel="noopener noreferrer" className="social-ring">
                  <Github className="w-4 h-4" /></a>
                <a href="https://www.linkedin.com/in/riteshguleria007" target="_blank" rel="noopener noreferrer" className="social-ring">
                  <Linkedin className="w-4 h-4" /></a>
                <a href="mailto:ritesh127.0.0.1@gmail.com" className="social-ring">
                  <Mail className="w-4 h-4" /></a>
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <form action="https://formspree.io/f/xaqqqddq" method="POST" className="max-w-2xl space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <input name="name" placeholder="Name" required
                    className="w-full bg-transparent border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-700 focus:outline-none focus:border-red-600/40 transition-colors" />
                  <input name="email" type="email" placeholder="Email" required
                    className="w-full bg-transparent border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-700 focus:outline-none focus:border-red-600/40 transition-colors" />
                </div>
                <input name="_subject" placeholder="Subject"
                  className="w-full bg-transparent border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-700 focus:outline-none focus:border-red-600/40 transition-colors" />
                <textarea name="message" placeholder="Your message..." rows={4} required
                  className="w-full bg-transparent border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-700 focus:outline-none focus:border-red-600/40 transition-colors resize-none" />
                <button type="submit"
                  className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-red-500 transition-colors">
                  <Send className="w-3.5 h-3.5" /> Send message
                </button>
              </form>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ─── Footer ───────────────────────────────────────────────────────── */}
      <footer className="pt-12 pb-4 overflow-hidden">
        <div className="crosshair-line" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between py-4 gap-2 text-[11px] text-zinc-700 font-mono">
          <span>Ritesh Guleria © {new Date().getFullYear()}</span>
          <span>India</span>
          <span className="hidden sm:inline opacity-50">Ctrl + ` for a surprise</span>
        </div>
        <div className="giant-name px-4 mt-4">
          RITESH<br className="sm:hidden" /> GULERIA<span className="text-red-600/15">.</span>
        </div>
      </footer>
    </>
  );
}
