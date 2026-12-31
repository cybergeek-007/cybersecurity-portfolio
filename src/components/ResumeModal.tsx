import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Mail, Shield, CheckCircle, AlertCircle } from 'lucide-react';

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'tempmail.com', 'throwaway.email',
  'yopmail.com', 'sharklasers.com', 'guerrillamailblock.com', 'grr.la',
  'guerrillamail.info', 'guerrillamail.de', 'trbvm.com', 'maildrop.cc',
  'dispostable.com', 'trashmail.com', 'trashmail.me', 'trashmail.net',
  'tempail.com', 'temp-mail.org', 'fakeinbox.com', 'getnada.com',
  'mohmal.com', 'mailnesia.com', 'inboxbear.com', 'harakirimail.com',
  'mintemail.com', 'mailcatch.com', 'mvrht.net', 'getairmail.com',
  'binkmail.com', 'bobmail.info', 'chammy.info', 'devnullmail.com',
  'emailondeck.com', 'firemailbox.club', 'flitafir.de', 'imgof.com',
  'instant-mail.de', 'jetable.org', 'klzlk.com', 'lackmail.net',
  'letthemeatspam.com', 'lol.ovpn.to', 'mailexpire.com', 'mailforspam.com',
  'mailhub.pw', 'mailscrap.com', 'meltmail.com', 'mobi.web.id',
  'objectmail.com', 'proxymail.eu', 'rcpt.at', 'reallymymail.com',
  'rtrtr.com', 'spambox.us', 'superrito.com', 'teleworm.us',
  'temp-mail.de', 'tempinbox.com', 'tempmailer.com', 'tempsky.com',
  'thrma.com', 'tmpmail.net', 'trash-mail.at', 'trashymail.com',
  'trbvn.com', 'trickmail.net', 'wegwerfmail.de', 'wegwerfmail.net',
  '10minutemail.com', 'mailtemp.info', 'tempm.com', 'throwam.com',
]);

const VALID_TLDS = new Set([
  'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'live.com',
  'protonmail.com', 'proton.me', 'icloud.com', 'me.com', 'aol.com',
  'zoho.com', 'mail.com', 'gmx.com', 'yandex.com', 'tutanota.com',
]);

const VALID_SUFFIXES = ['edu', 'ac.in', 'org', 'gov', 'gov.in', 'edu.in', 'ac.uk', 'edu.au'];

function validateEmail(email: string): { valid: boolean; reason?: string } {
  const trimmed = email.trim().toLowerCase();
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(trimmed))
    return { valid: false, reason: 'Invalid email format' };
  const domain = trimmed.split('@')[1];
  if (DISPOSABLE_DOMAINS.has(domain))
    return { valid: false, reason: 'Disposable emails are not allowed' };
  const isValid = VALID_TLDS.has(domain) || VALID_SUFFIXES.some((s) => domain === s || domain.endsWith('.' + s));
  if (!isValid) {
    const tld = domain.split('.').pop()!;
    if (!['com', 'net', 'org', 'io', 'dev', 'co', 'me', 'in', 'uk', 'de', 'fr', 'jp', 'au', 'ca'].includes(tld))
      return { valid: false, reason: 'Please use a recognized email provider' };
  }
  return { valid: true };
}

function checkRateLimit(): boolean {
  const key = 'resume_dl_rl';
  const now = Date.now();
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '[]') as number[];
    const recent = stored.filter((t) => now - t < 3600000);
    if (recent.length >= 5) return false;
    recent.push(now);
    localStorage.setItem(key, JSON.stringify(recent));
    return true;
  } catch { return true; }
}

interface Props { open: boolean; onClose: () => void; }

export default function ResumeModal({ open, onClose }: Props) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'validating' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validation = validateEmail(email);
    if (!validation.valid) {
      setStatus('error');
      setErrorMsg(validation.reason || 'Invalid email');
      return;
    }
    if (!checkRateLimit()) {
      setStatus('error');
      setErrorMsg('Too many downloads. Try again in an hour.');
      return;
    }

    setStatus('validating');

    try {
      await fetch('https://formspree.io/f/xaqqqddq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _subject: 'Resume Downloaded',
          email: email.trim().toLowerCase(),
          message: `Resume downloaded by ${email.trim().toLowerCase()} at ${new Date().toISOString()}`,
          type: 'resume_download',
        }),
      });
    } catch {}

    setStatus('success');
    setTimeout(() => {
      const link = document.createElement('a');
      link.href = '/resume.pdf';
      link.download = 'Ritesh_Guleria_Resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 800);

    setTimeout(() => {
      onClose();
      setEmail('');
      setStatus('idle');
    }, 2500);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-[#0a0a0a] border border-[#1a1a1a] p-6 sm:p-8 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}>

            <button onClick={onClose} className="absolute top-4 right-4 text-zinc-700 hover:text-zinc-400 transition-colors">
              <X className="w-4 h-4" />
            </button>

            {status === 'success' ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}>
                  <CheckCircle className="w-14 h-14 text-red-500 mx-auto mb-4" />
                </motion.div>
                <h3 className="font-display text-lg font-bold text-white mb-2">Downloading...</h3>
                <p className="text-[13px] text-zinc-500">Your resume download will start shortly.</p>
              </motion.div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 flex items-center justify-center bg-red-600/10 border border-red-500/20">
                    <Download className="w-4 h-4 text-red-500" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">Download Resume</h3>
                    <p className="text-[11px] text-zinc-600">Enter your email to download</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-700" />
                      <input type="email" required placeholder="your@email.com" value={email}
                        onChange={(e) => { setEmail(e.target.value); setStatus('idle'); setErrorMsg(''); }}
                        className="w-full pl-9 pr-4 py-3 bg-transparent border border-[#1a1a1a] text-[13px] text-white placeholder-zinc-700 focus:outline-none focus:border-red-500/40 transition-colors"
                        autoFocus />
                    </div>
                    {errorMsg && (
                      <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-1.5 mt-2 text-[11px] text-red-500 font-mono">
                        <AlertCircle className="w-3 h-3" />{errorMsg}
                      </motion.p>
                    )}
                  </div>

                  <button type="submit" disabled={status === 'validating'}
                    className="w-full px-6 py-3 bg-red-600 text-white font-medium text-[13px] hover:bg-red-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                    {status === 'validating' ? (
                      <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Verifying...</>
                    ) : (<><Download className="w-3.5 h-3.5" /> Download Resume</>)}
                  </button>

                  <div className="flex items-center gap-2 text-[10px] text-zinc-700">
                    <Shield className="w-3 h-3 flex-shrink-0" />
                    <span>Your email is only used to track downloads. No spam, ever.</span>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
