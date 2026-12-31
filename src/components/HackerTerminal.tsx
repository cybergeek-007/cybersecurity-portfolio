import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const ASCII_BANNER = `
 ██▀███    ▄████
▓██ ▒ ██▒ ██▒ ▀█▒
▓██ ░▄█ ▒▒██░▄▄▄░
▒██▀▀█▄  ░▓█  ██▓
░██▓ ▒██▒░▒▓███▀▒
░ ▒▓ ░▒▓░ ░▒   ▒
  ░▒ ░ ▒░  ░   ░
`.trim();

type Line = { type: 'input' | 'output' | 'error' | 'ascii'; text: string };

const COMMANDS: Record<string, () => string | string[]> = {
  help: () => [
    'Available commands:',
    '  whoami     — About me',
    '  ls         — List projects',
    '  skills     — Technical skills',
    '  contact    — Get in touch',
    '  socials    — Social links',
    '  certs      — Certifications',
    '  uname -a   — System info',
    '  neofetch   — Quick profile',
    '  clear      — Clear terminal',
    '  exit       — Close terminal',
    '',
    'Try: sudo rm -rf /',
  ].join('\n'),

  whoami: () => [
    'Ritesh Guleria',
    'Penetration Tester | Security Researcher | Ethical Hacker',
    '',
    'B.E CSE (Cyber Security) — Chitkara University (2023-2027)',
    'Minor in CSE — IIT Mandi (2024-2025)',
    '',
    'I find vulnerabilities before attackers do.',
    'I build tools that automate what I do manually.',
  ].join('\n'),

  ls: () => [
    'drwxr-xr-x  VulnClaw/              — AI-powered pentest pipeline',
    'drwxr-xr-x  PhishGuard/            — Email forensics platform',
    'drwxr-xr-x  Supply-Chain-Sentinel/ — npm supply chain auditor',
    'drwxr-xr-x  ManifestGuard/         — Chrome extension scanner',
    'drwxr-xr-x  CyberStrike/           — AI offensive security harness',
    'drwxr-xr-x  PulseWatch/            — API monitoring SaaS',
    'drwxr-xr-x  zero-proxy/            — Zero-Trust attendance system',
  ].join('\n'),

  skills: () => [
    '[Web App Security]  SQLi · XSS · CSRF · SSRF · XXE · IDOR',
    '[Network]           Nmap · Wireshark · MITM · Priv Esc',
    '[Tools]             Burp Suite · Metasploit · ZAP · SQLmap · Nuclei',
    '[Languages]         Python · TypeScript · C++ · Bash · Java',
    '[Frameworks]        OWASP Top 10 · MITRE ATT&CK · NIST · PTES',
  ].join('\n'),

  contact: () => [
    '📧 ritesh127.0.0.1@gmail.com',
    '🔗 linkedin.com/in/riteshguleria007',
    '🐙 github.com/cybergeek-007',
  ].join('\n'),

  socials: () => [
    'GitHub:    https://github.com/cybergeek-007',
    'LinkedIn:  https://linkedin.com/in/riteshguleria007',
    'TryHackMe: https://tryhackme.com/p/1mth3prie5t',
  ].join('\n'),

  certs: () => [
    '✓ Jr Penetration Tester — TryHackMe (2025)',
    '✓ Google Cybersecurity Certificate — Google (2024)',
    '✓ Ethical Hacking — NPTEL (2024)',
    '✓ Azure Cloud Fundamentals — Wipro COE (2026)',
  ].join('\n'),

  'uname -a': () =>
    'RiteshOS 6.0.0-security #1 SMP x86_64 GNU/Linux — All systems operational.',

  neofetch: () => [
    '       ████████       ritesh@cybersec',
    '     ██        ██     ─────────────────',
    '   ██    ████    ██   OS: Kali Linux',
    '   ██  ██    ██  ██   Role: Penetration Tester',
    '   ██    ████    ██   Skills: 30+ tools',
    '     ██        ██     CTFs: 4+ competed',
    '       ████████       Rooms: 300+ completed',
    '                      Rank: Top 1% globally',
  ].join('\n'),

  'sudo rm -rf /': () => 'Nice try. 😏 Permission denied — ethics module active.',
  'sudo': () => 'Nope. We don\'t do that here.',
  'hack': () => 'Only with written authorization. 🤝',
  'ping': () => 'PONG. Latency: 0ms (I\'m right here)',
  'date': () => new Date().toString(),
  'pwd': () => '/home/ritesh/portfolio',
  'cat /etc/passwd': () => 'Access denied. Try harder. 😄',
  'rm': () => 'Destructive operations require authorization. See: methodology section.',
};

export default function HackerTerminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addLines = useCallback((newLines: Line[]) => {
    setLines((prev) => [...prev, ...newLines]);
  }, []);

  const handleCommand = useCallback((cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistoryIdx(-1);
    addLines([{ type: 'input', text: trimmed }]);

    if (trimmed === 'clear') {
      setLines([]);
      return;
    }
    if (trimmed === 'exit') {
      setOpen(false);
      setLines([]);
      return;
    }

    const handler = COMMANDS[trimmed] || COMMANDS[trimmed.split(' ')[0]];
    if (handler) {
      const result = handler();
      const text = Array.isArray(result) ? result.join('\n') : result;
      addLines([{ type: 'output', text }]);
    } else {
      addLines([{ type: 'error', text: `command not found: ${trimmed}. Type 'help' for available commands.` }]);
    }
  }, [addLines]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const idx = Math.min(historyIdx + 1, history.length - 1);
        setHistoryIdx(idx);
        setInput(history[idx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        const idx = historyIdx - 1;
        setHistoryIdx(idx);
        setInput(history[idx]);
      } else {
        setHistoryIdx(-1);
        setInput('');
      }
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '`' && e.ctrlKey) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines]);

  useEffect(() => {
    if (open && lines.length === 0) {
      addLines([
        { type: 'ascii', text: ASCII_BANNER },
        { type: 'output', text: 'Welcome to RG Terminal v1.0.0' },
        { type: 'output', text: 'Type \'help\' for available commands.\n' },
      ]);
    }
  }, [open, lines.length, addLines]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-10 h-10 bg-black border border-[#1a1a1a] flex items-center justify-center text-zinc-700 hover:text-red-500 hover:border-red-500/30 transition-all group"
        title="Open Terminal (Ctrl+`)"
      >
        <span className="font-mono text-sm group-hover:scale-110 transition-transform">{'>'}_</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-50 w-[90vw] max-w-lg overflow-hidden border border-[#1a1a1a] shadow-2xl shadow-black/80"
          >
            <div className="bg-[#0a0a0a]/98 backdrop-blur-xl">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#1a1a1a]">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/80 cursor-pointer" onClick={() => setOpen(false)} />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  </div>
                  <span className="font-mono text-xs text-zinc-500 ml-2">ritesh@cybersec ~ %</span>
                </div>
                <button onClick={() => setOpen(false)} className="text-zinc-600 hover:text-zinc-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div ref={scrollRef} className="p-4 h-80 overflow-y-auto font-mono text-sm" onClick={() => inputRef.current?.focus()}>
                {lines.map((line, i) => (
                  <div key={i} className={`whitespace-pre-wrap mb-1 ${
                    line.type === 'input' ? 'text-zinc-300' :
                    line.type === 'error' ? 'text-red-400' :
                    line.type === 'ascii' ? 'text-red-500/50' :
                    'text-zinc-500'
                  }`}>
                    {line.type === 'input' && <span className="text-red-500">$ </span>}
                    {line.text}
                  </div>
                ))}

                <div className="flex items-center">
                  <span className="text-red-500 mr-1">$</span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="bg-transparent border-none outline-none text-zinc-300 flex-1 font-mono text-sm caret-red-500"
                    spellCheck={false}
                    autoComplete="off"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
