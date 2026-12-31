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

        // Use the site owner's email as the 'email' field so Formspree
        // treats this as a notification from the owner's own address and
        // doesn't spam-filter non-existent reply-to addresses.
        const OWNER_EMAIL = 'ritesh127.0.0.1@gmail.com';
        const unique = `${geo.ip}-${Date.now()}`;

        const payload = {
          _subject: `🌐 Visitor: ${geo.city || 'Unknown'}, ${geo.country_name || 'Unknown'}`,
          _replyto: OWNER_EMAIL,
          email: OWNER_EMAIL,
          name: `${geo.city || 'Unknown'} · ${geo.country_name || 'Unknown'}`,
          visitor_id: unique,
          location: `${geo.city}, ${geo.region}, ${geo.country_name} (${geo.country_code})`,
          ip: geo.ip,
          isp: geo.org,
          coordinates: `${geo.latitude}, ${geo.longitude}`,
          timezone: geo.timezone,
          referrer: document.referrer || 'direct',
          device: navigator.userAgent,
          screen: `${screen.width}x${screen.height}`,
          language: navigator.language,
          page: window.location.href,
          timestamp: new Date().toISOString(),
          message: [
            `📍 ${geo.city}, ${geo.region}, ${geo.country_name} (${geo.country_code})`,
            `🌐 IP: ${geo.ip}`,
            `📡 ISP: ${geo.org}`,
            `🧭 ${geo.latitude}, ${geo.longitude}`,
            `🕐 ${geo.timezone}`,
            `🔗 Referrer: ${document.referrer || 'direct'}`,
            `💻 ${navigator.userAgent}`,
            `📱 ${screen.width}x${screen.height}`,
            `🌍 ${navigator.language}`,
            `📄 ${window.location.href}`,
            `⏰ ${new Date().toISOString()}`,
          ].join('\n'),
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
