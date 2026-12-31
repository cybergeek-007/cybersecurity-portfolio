<h1 align="center">Ritesh Guleria — Cybersecurity Portfolio</h1>

<p align="center">
  <strong>Editorial portfolio for a security researcher and penetration tester</strong>
</p>

<p align="center">
  <a href="https://riteshguleriacv.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-dc2626?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" /></a>
  <a href="https://github.com/cybergeek-007"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" /></a>
  <a href="https://www.linkedin.com/in/riteshguleria007"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Framer_Motion-12-0055FF?style=flat-square&logo=framer&logoColor=white" />
</p>

---

## About

A single-page portfolio built on an editorial black/white/red palette. The layout
is inspired by the clean typography of [joseadrianbuctuanon.dev](https://www.joseadrianbuctuanon.dev/)
and the full-viewport section rhythm of [programatorio.com](https://programatorio.com/).

Every section fills the viewport. Typography does the heavy lifting; there are no
decorative gradients, no 3D fluff, no stock illustrations.

## Highlights

- **Full-viewport sections** with scroll-snap and crosshair dividers
- **Rotating role text** cycling through Security Researcher, Penetration Tester, Bug Hunter, CTF Player, Tool Builder
- **Horizontal tool marquee** — Burp, Nmap, Metasploit, Nuclei, Ghidra, and more
- **Editorial numbered Skills layout** — big category headings on the left, inline tags on the right
- **CTF list** — MythX (9th / 272 teams), Black Hat India (28th worldwide), CREST, VishwaCTF, ZeroDay Heist, Oblivion
- **Mailsuite Hall of Fame** — responsible vulnerability disclosure recognition
- **Animated 300+ TryHackMe rooms counter** with easing count-up
- **Email-gated resume download** with disposable-domain detection and client-side rate limiting
- **Visitor geolocation notifications** via ipapi.co + Formspree
- **Easter eggs** — Ctrl+\` opens a hacker terminal, Konami code triggers red matrix rain
- **Fully responsive** with mobile menu and adaptive typography

## Sections

| # | Section | What's there |
|---|---------|--------------|
| 01 | Hero | Name, rotating role, status badge, CTAs, social |
| 02 | Statement | "I find vulnerabilities before attackers do" |
| 03 | About | Education, approach, animated stat counters |
| 04 | Statement | "Hack first, then secure" |
| 05 | Recognition | Mailsuite Hall of Fame row |
| 06 | CTFs | 6 competitions with placement badges |
| 07 | Skills | Numbered editorial layout, 6 categories |
| 08 | Education & Certs | Chitkara, IIT Mandi, TryHackMe, Google, NPTEL, Microsoft |
| 09 | Process | Six-phase pentesting methodology + ethics note |
| 10 | Contact | Big email, pill tags, Formspree form |
| 11 | Footer | Giant typographic signature |

## Stack

| Layer | Tool |
|-------|------|
| UI | React 19 |
| Language | TypeScript 5.9 |
| Build | Vite 7 |
| Styling | Tailwind CSS 3 + CSS custom properties |
| Animation | Framer Motion 12 |
| Icons | Lucide React |
| Fonts | Space Grotesk, Inter, JetBrains Mono (Google Fonts) |
| Forms | Formspree |
| Geolocation | ipapi.co |
| Hosting | Vercel |

## Getting started

```bash
git clone https://github.com/cybergeek-007/cybersecurity-portfolio.git
cd cybersecurity-portfolio
npm install
npm run dev
```

Open `http://localhost:5173`.

### Build & preview

```bash
npm run build      # typecheck + production bundle → dist/
npm run preview    # serve the production build locally
```

## Project structure

```
├── public/
│   ├── favicon.svg        # <RG/> SVG mark
│   ├── resume.pdf         # downloadable resume
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── HackerTerminal.tsx   # Ctrl+` easter egg
│   │   └── ResumeModal.tsx      # email-gated download
│   ├── hooks/
│   │   ├── useEasterEggs.ts     # Konami + matrix rain + dynamic title
│   │   └── useVisitorTracking.ts
│   ├── App.tsx            # all sections live here
│   ├── index.css          # design tokens + global styles
│   └── main.tsx           # entry
├── index.html
├── vercel.json            # security headers, caching
├── tailwind.config.js
├── vite.config.ts
└── package.json
```

## Design tokens

| Token | Value |
|-------|-------|
| Background | `#000000` |
| Text | `#ffffff` |
| Accent | `#dc2626` |
| Muted text | `#52525b` → `#a1a1aa` |
| Surface | `#0a0a0a` |
| Border | `#27272a` |

## Configuration

### Contact + visitor tracking

Both the contact form and the visitor-tracking hook post to the same Formspree
endpoint. Point them to your own form:

- `src/App.tsx` — contact form action
- `src/hooks/useVisitorTracking.ts` — tracker POST URL

### Resume

Drop your PDF at `public/resume.pdf`. The modal validates the visitor's email
(format, disposable-domain blocklist, local rate limit of 5/hour), logs the
download via Formspree, then triggers the file download.

### TryHackMe stats

Open `src/App.tsx` and edit the About section's hard-coded counters.

## Security

Shipped with:

- **Strict Content-Security-Policy** — no inline scripts, no `eval`, no third-party scripts, `frame-ancestors 'none'`, `upgrade-insecure-requests`
- **HSTS** with `preload`
- **X-Frame-Options: DENY**, **X-Content-Type-Options: nosniff**
- **Referrer-Policy: strict-origin-when-cross-origin**
- **Permissions-Policy** denying camera, microphone, geolocation, FLoC
- No API keys or secrets in the client bundle
- All network calls over HTTPS
- `npm audit` clean, zero runtime vulnerabilities

Note: the visitor-tracking hook collects IP, coarse location, user agent, and
referrer. If your audience is in the EU / UK / similar jurisdictions, consider
adding a consent prompt before the first fire.

## Deployment

This repo is wired for Vercel — push to `main` and Vercel builds + deploys
automatically. `vercel.json` sets the security headers and asset caching.

To deploy elsewhere:
- **Netlify** — works out of the box; translate `vercel.json` headers to `_headers`
- **Cloudflare Pages** — build command `npm run build`, output `dist`
- **GitHub Pages** — serve `dist/`; add a `_headers` equivalent via a workflow

## License

MIT — see [LICENSE](LICENSE).

---

<p align="center">
  Built by <strong>Ritesh Guleria</strong> · <code>Ctrl + `</code> for a surprise
</p>
