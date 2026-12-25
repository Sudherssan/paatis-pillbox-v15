import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import NotificationPopup from "@/components/notifications/NotificationPopup";
import ServiceWorkerRegistration from "@/components/pwa/ServiceWorkerRegistration";
import DoseAutomation from "@/components/automation/DoseAutomation";

/* ==========================================================================
   1. GLOBAL FONT CONFIGURATION
   --------------------------------------------------------------------------
   Geist is loaded through next/font so fonts are self-hosted at build time.
   This avoids an extra runtime request to Google Fonts and reduces layout
   shifts on slower mobile connections.
   ========================================================================== */

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  fallback: ["Arial", "Helvetica", "sans-serif"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});

/* ==========================================================================
   2. APPLICATION CONSTANTS
   ========================================================================== */

const APP_NAME = "Paati's Pillbox";

const APP_SHORT_NAME = "Paati's Pillbox";

const APP_DESCRIPTION =
  "Care beyond distance. One dose at a time. A simple and caring medication management platform connecting caregivers with their loved ones.";

const APP_LOCALE = "en_IN";

/*
 * Keep the app usable locally and on preview deployments.
 * Set NEXT_PUBLIC_APP_URL to the production URL before deployment.
 * Example: NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
 */
const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

const APP_THEME = {
  light: "#F5FAF7",
  dark: "#10251D",
  primary: "#14532D",
};

const APP_KEYWORDS = [
  "Paati's Pillbox",
  "medicine reminder",
  "medicine tracker",
  "medication management",
  "elderly care",
  "caregiver dashboard",
  "patient dashboard",
  "medicine adherence",
  "healthcare technology",
  "family healthcare",
  "Tamil medicine reminder",
  "medicine schedule",
  "dose tracking",
  "prescription management",
  "medication notifications",
  "remote patient monitoring",
  "caregiver assistance",
  "senior citizen healthcare",
];

/* ==========================================================================
   3. APPLICATION METADATA
   --------------------------------------------------------------------------
   Indexing is disabled for the demo/private application. Revisit robots
   settings only if a public marketing site is intentionally made indexable.
   ========================================================================== */

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} | Care Beyond Distance`,
    template: `%s | ${APP_NAME}`,
  },

  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  authors: [{ name: "Paati's Pillbox Team" }],
  creator: APP_NAME,
  publisher: APP_NAME,
  category: "healthcare",
  keywords: APP_KEYWORDS,

  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      noarchive: true,
      nosnippet: true,
    },
  },

  referrer: "strict-origin-when-cross-origin",

  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },

  openGraph: {
    type: "website",
    locale: APP_LOCALE,
    siteName: APP_NAME,
    title: `${APP_NAME} | Care Beyond Distance`,
    description: APP_DESCRIPTION,
    url: APP_URL,
  },

  twitter: {
    card: "summary_large_image",
    title: APP_NAME,
    description: APP_DESCRIPTION,
  },

  icons: {
    icon: [
      { url: "/icons/favicon.ico" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icons/favicon.ico",
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
    ],
  },

  manifest: "/manifest.json",

  appleWebApp: {
    capable: true,
    title: APP_SHORT_NAME,
    statusBarStyle: "default",
  },

  other: {
    "mobile-web-app-capable": "yes",
    "msapplication-TileColor": APP_THEME.light,
    "msapplication-TileImage": "/icons/icon-192.png",
    "application-name": APP_NAME,
  },
};

/* ==========================================================================
   4. VIEWPORT AND MOBILE DEVICE CONFIGURATION
   --------------------------------------------------------------------------
   - device-width keeps the layout aligned with the physical screen.
   - maximumScale remains 5 so users can zoom in for readability.
   - viewportFit cover allows safe-area spacing on notched devices.
   ========================================================================== */

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: APP_THEME.light,
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: APP_THEME.dark,
    },
  ],
  colorScheme: "light",
};

/* ==========================================================================
   5. ROOT LAYOUT TYPES
   ========================================================================== */

interface RootLayoutProps {
  children: ReactNode;
}

/* ==========================================================================
   6. GLOBAL DOCUMENT STRUCTURE
   ========================================================================== */

export default function RootLayout({
  children,
}: Readonly<RootLayoutProps>) {
  return (
    <html
      lang="en-IN"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Browser and installed-app hints */}
        <meta name="application-name" content={APP_NAME} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content={APP_SHORT_NAME} />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="default"
        />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="color-scheme" content="light" />
        <meta name="msapplication-TileColor" content={APP_THEME.light} />

        {/* Connection hints for services used by the application */}
        <link rel="dns-prefetch" href="https://*.supabase.co" />

        {/* The Next.js font loader handles Geist font delivery locally. */}
      </head>

      <body
        className={[
          "min-h-screen",
          "min-h-dvh",
          "overflow-x-hidden",
          "bg-[#F5FAF7]",
          "text-[#18372B]",
          "antialiased",
          "selection:bg-[#C8E9D7]",
          "selection:text-[#14532D]",
          "[text-rendering:optimizeLegibility]",
        ].join(" ")}
        data-app-name="paatis-pillbox"
        data-app-shell="root"
      >
        <AppProvider>
        <NotificationPopup />
        <ServiceWorkerRegistration />
          <DoseAutomation />
        {/* ================================================================
            6.1 ACCESSIBILITY: SKIP NAVIGATION
            Keyboard and switch-control users can bypass repeated navigation.
           ================================================================ */}

        <a
          href="#main-content"
          className="
            sr-only
            focus:not-sr-only
            focus:fixed
            focus:left-4
            focus:top-4
            focus:z-[9999]
            focus:max-w-[calc(100vw-2rem)]
            focus:rounded-xl
            focus:bg-white
            focus:px-5
            focus:py-3
            focus:font-semibold
            focus:text-green-900
            focus:shadow-xl
            focus:outline
            focus:outline-2
            focus:outline-offset-2
            focus:outline-green-700
          "
        >
          Skip to main content
        </a>

        {/* ================================================================
            6.2 APPLICATION ROOT
            min-h-dvh handles modern mobile browser viewport changes.
            Safe-area padding is applied to the shell for edge-to-edge devices.
           ================================================================ */}

        <div
          id="app-root"
          className="
            relative
            flex
            min-h-screen
            min-h-dvh
            w-full
            flex-col
            overflow-x-clip
            bg-[#F5FAF7]
            pb-[env(safe-area-inset-bottom)]
          "
        >
          {/* Main application content */}
          <main
            id="main-content"
            className="
              relative
              flex-1
              min-w-0
              outline-none
              [overflow-wrap:anywhere]
            "
            tabIndex={-1}
          >
            {children}
          </main>

          {/* ==============================================================
              6.3 GLOBAL PORTAL MOUNT POINTS
              Reserved for dialogs, toast messages, alerts and confirmations.
              Keep these outside <main> so overlays are not clipped by page
              layout containers. Components can portal into these IDs later.
             ============================================================== */}

          <div id="modal-root" aria-live="off" />

          <div
            id="toast-root"
            aria-live="polite"
            aria-atomic="true"
          />

          <div
            id="notification-root"
            aria-live="polite"
            aria-atomic="true"
          />

          <div
            id="confirmation-root"
            aria-live="assertive"
            aria-atomic="true"
          />

          {/* ==============================================================
              6.4 GLOBAL STATUS REGION
              Client components may update this region for connection and
              background-sync status. It is visually hidden by default.
             ============================================================== */}

          <div
            id="global-status"
            className="sr-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          />
        </div>

        </AppProvider>

        {/* ================================================================
            7. NO-JAVASCRIPT FALLBACK
            Core pages require JavaScript, but this message makes the
            requirement understandable instead of leaving a blank screen.
           ================================================================ */}

        <noscript>
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 10000,
              display: "grid",
              placeItems: "center",
              padding: "24px",
              background: APP_THEME.light,
              color: APP_THEME.primary,
              textAlign: "center",
              fontFamily: "Arial, sans-serif",
            }}
          >
            <div style={{ maxWidth: "420px" }}>
              <h1 style={{ fontSize: "24px", marginBottom: "12px" }}>
                JavaScript is required
              </h1>
              <p style={{ lineHeight: 1.6 }}>
                Please enable JavaScript in your browser to use {APP_NAME}.
                Your medicine schedule and care dashboard will be available
                after JavaScript is enabled.
              </p>
            </div>
          </div>
        </noscript>
      </body>
    </html>
  );
}

/* ==========================================================================
   8. MOBILE AND ACCESSIBILITY IMPLEMENTATION NOTES
   --------------------------------------------------------------------------
   The root layout provides the document-level foundations. Responsive page
   layouts, mobile navigation, large-text controls, Tamil language selection,
   voice playback, and high-contrast toggles are implemented by their
   respective client components and globals.css.

   Important production notes:
   1. Set NEXT_PUBLIC_APP_URL to the deployed HTTPS URL.
   2. Add the referenced icon files under /public/icons.
   3. Keep private medicine and patient routes protected by server-side
      authentication and authorization before production deployment.
   4. Do not put Supabase service-role keys in client-side code.
   5. The service worker caches only static assets and an offline message.
   6. Browser speech playback is not a background notification service.
   7. Reliable 30-minute missed-dose alerts need a backend scheduler.
   ========================================================================== */

