import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'שׁוֹמְרֵי הַזְּמַן',
  description: 'משחק קריאה, כתיבה וחשבון בתוך סיפור הרפתקאות',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'שומרי הזמן', statusBarStyle: 'black-translucent' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://education-eight-topaz.vercel.app'),
  // 🖼️ תצוגה מקדימה כששולחים קישור (וואטסאפ, פייסבוק)
  openGraph: { title: 'שומרי הזמן', description: 'משחק הרפתקאות שלומד להכיר את הילד שלך – קריאה, חשבון, אנגלית ומדע.', images: [{ url: '/og.png', width: 1200, height: 630 }], locale: 'he_IL', type: 'website' },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};

export const viewport: Viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#140f33',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Rubik:wght@400;500;600;700&family=Frank+Ruhl+Libre:wght@700;900&family=Noto+Sans+Hebrew:wght@400;600;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        {/* המשחק התעדכן בזמן שהדף היה פתוח? קובץ ישן לא נטען → טוענים מחדש לבד (פעם בדקה לכל היותר) */}
        <script dangerouslySetInnerHTML={{ __html: `window.addEventListener('error',function(e){var m=String((e&&e.message)||'');if(/Loading chunk|ChunkLoadError|Loading CSS chunk/.test(m)){try{var k='autoReloadAt',l=+(sessionStorage.getItem(k)||0);if(Date.now()-l>60000){sessionStorage.setItem(k,Date.now());location.reload();}}catch(x){}}});window.addEventListener('unhandledrejection',function(e){var m=String((e&&e.reason&&(e.reason.name+' '+e.reason.message))||'');if(/ChunkLoadError|Loading chunk/.test(m)){try{var k='autoReloadAt',l=+(sessionStorage.getItem(k)||0);if(Date.now()-l>60000){sessionStorage.setItem(k,Date.now());location.reload();}}catch(x){}}});` }} />
        {/* "הוסף למסך הבית": האייקון נפתח לפי המכשיר – בטלפון של הילד ישר למשחק שלו, בטלפון של ההורה לאזור ההורים */}
        <script dangerouslySetInnerHTML={{ __html: `window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__bip=e;window.dispatchEvent(new Event('bip-ready'));});window.__setManifest=function(){try{var p=location.pathname,r=localStorage.getItem('deviceRole')||'',k=localStorage.getItem('kidMode')||'',m=p.match(/^\\/play\\/([\\w-]+)/),u='/api/manifest',t='שומרי הזמן';if(m){u+='?to=kid&c='+m[1];}else if(r==='kid'&&k){u+='?to=kid&c='+encodeURIComponent(k);}else if(r==='admin'||p.indexOf('/admin')===0){u+='?to=admin';t='הורים';}var l=document.querySelector('link[rel=manifest]');if(!l){l=document.createElement('link');l.rel='manifest';document.head.appendChild(l);}if(l.getAttribute('href')!==u)l.setAttribute('href',u);var a=document.querySelector('meta[name=apple-mobile-web-app-title]');if(a)a.setAttribute('content',t);}catch(x){}};window.__setManifest();(function(){var h=history,f=function(n){var o=h[n];h[n]=function(){var v=o.apply(this,arguments);setTimeout(window.__setManifest,0);return v;};};f('pushState');f('replaceState');window.addEventListener('popstate',function(){setTimeout(window.__setManifest,0);});})();` }} />
        {children}
      </body>
    </html>
  );
}
