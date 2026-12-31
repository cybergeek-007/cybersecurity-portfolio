import { useEffect } from 'react';

interface GeoData {
  ip: string;
  city: string;
  region: string;
  country_name: string;
  country_code: string;
  latitude: number;
  longitude: number;
  timezone: string;
  org: string;
}

export function useVisitorTracking() {
  useEffect(() => {
    if (sessionStorage.getItem('visitor_tracked')) return;

    const track = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(5000) });
        if (!res.ok) return;
        const geo: GeoData = await res.json();

        sessionStorage.setItem('visitor_tracked', '1');

        const payload = {
          _subject: `🌐 Portfolio Visitor: ${geo.city || 'Unknown'}, ${geo.country_name || 'Unknown'}`,
          email: 'visitor@portfolio.tracker',
          name: `Visitor from ${geo.city || 'Unknown'}`,
          message: [
            `📍 Location: ${geo.city}, ${geo.region}, ${geo.country_name} (${geo.country_code})`,
            `🌐 IP: ${geo.ip}`,
            `📡 ISP: ${geo.org}`,
            `🧭 Coordinates: ${geo.latitude}, ${geo.longitude}`,
            `🕐 Timezone: ${geo.timezone}`,
            `🔗 Referrer: ${document.referrer || 'direct'}`,
            `💻 Device: ${navigator.userAgent}`,
            `📱 Screen: ${screen.width}x${screen.height}`,
            `🌍 Language: ${navigator.language}`,
            `📄 Page: ${window.location.href}`,
            `⏰ Timestamp: ${new Date().toISOString()}`,
          ].join('\n'),
          type: 'visitor_tracking',
        };

        await fetch('https://formspree.io/f/xaqqqddq', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch {
        // Silent fail — tracking should never impact user experience
      }
    };

    const timer = setTimeout(track, 2000);
    return () => clearTimeout(timer);
  }, []);
}
