"use client"

/**
 * =============================================================================
 * BOOMLEX LANDING PAGE - MAIN PAGE (SEO OPTIMIZED)
 * =============================================================================
 *
 * FILE: pages/index.js
 * LOCATION: Place in your Next.js project's /pages folder
 *
 * DEPENDENCIES:
 * - React (comes with Next.js)
 * - Tailwind CSS v3
 * - next/head for SEO
 *
 * IMPORTS NEEDED:
 * - Make sure all component files exist in /components folder
 * - Make sure globals.css is imported in _app.js
 *
 * =============================================================================
 */

import { useRef, useState, useEffect } from "react"
import { useRouter } from "next/router"
import Head from "next/head"
import Script from "next/script"
import Cookies from "js-cookie"
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Snackbar,
  useTheme,
  useMediaQuery,
} from "@mui/material"
import CloseIcon from "@mui/icons-material/Close"

// HINT: These components should be in your /components folder
import HeroSection from "../../components/download/HeroSection"
import FeaturesSection from "../../components/download/FeaturesSection"
import ConsultantsSection from "../../components/download/ConsultantsSection"
import ContactSection from "../../components/download/ContactSection"
import PhoneMockup from "../../components/download/PhoneMockup"

export default function LandingPage() {
  const containerRef = useRef(null)
  const router = useRouter()

  // Referral + device/PWA detection state (migrated from old download page)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showIOSInstructions, setShowIOSInstructions] = useState(false)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState("")
  const [hasRef, setHasRef] = useState(false)

  // Referral detection
  useEffect(() => {
    if (!router) return
    if (router.isReady) {
      const { ref } = router.query
      if (ref && String(ref).trim() !== "") {
        Cookies.set("ref", String(ref), { expires: 7 })
        setHasRef(true)
      }
    }
  }, [router?.isReady, router?.query])

  // Device / PWA detection and beforeinstallprompt handler
  useEffect(() => {
    try {
      const ios =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
      setIsIOS(ios)

      const checkStandalone = () => {
        return (
          window.matchMedia("(display-mode: standalone)").matches ||
          window.navigator.standalone ||
          (document.referrer && document.referrer.includes("android-app://"))
        )
      }
      setIsStandalone(checkStandalone())

      const handleBeforeInstallPrompt = (e) => {
        e.preventDefault()
        setDeferredPrompt(e)
        showSnackbar("اپلیکیشن قابل نصب است")
      }

      window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
      return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    } catch (err) {
      // ignore server-side or navigator access errors
    }
  }, [])

  // MUI theme / mobile breakpoint for dialogs
  const theme = useTheme && useTheme()
  const isMobile = useMediaQuery && useMediaQuery(theme ? theme.breakpoints.down("md") : "(max-width:900px)")

  const showSnackbar = (message) => {
    setSnackbarMessage(message)
    setSnackbarOpen(true)
  }

  /**
   * Handles download clicks.
   *
   * ACTIVE:  "bazaar"  → Cafebazaar link
   * DISABLED: "direct" (APK), "myket"
   *
   * If a referral cookie exists, saves the pending download to localStorage
   * and redirects to the login page. Otherwise opens the store link directly.
   */
  const handleDownloadAction = async (downloadType = "bazaar") => {
    if (hasRef) {
      const downloadData = { type: downloadType, timestamp: Date.now() }

      // --- دانلود مستقیم (APK) - غیرفعال ---
      // if (downloadType === "direct")
      //   downloadData.url = "https://api.boomlex.ir/download/boomlex.apk"

      // --- دانلود از بازار - فعال ---
      if (downloadType === "bazaar")
        downloadData.url = "https://cafebazaar.ir/app/com.Boomlex"

      // --- دانلود از مایکت - غیرفعال ---
      // else if (downloadType === "myket")
      //   downloadData.url = "https://myket.ir/app/com.Boomlex"

      localStorage.setItem("pendingDownload", JSON.stringify(downloadData))
      router.push("/panel/auth/login")
      return
    }

    // No referral — open the Bazaar link directly
    window.open("https://cafebazaar.ir/app/com.Boomlex", "_blank")
  }

  /**
   * Used by HeroSection's Bazaar button.
   * ACTIVE only for "bazaar". Direct/Myket are disabled.
   */
  const handleDirectDownload = (url, type) => {
    if (type !== "bazaar") return // guard: only Bazaar allowed

    if (hasRef) {
      const downloadData = { type, url, timestamp: Date.now() }
      localStorage.setItem("pendingDownload", JSON.stringify(downloadData))
      router.push("/panel/auth/login")
    } else {
      window.open(url, "_blank")
    }
  }

  // --- PWA install handler - غیرفعال ---
  // const handleInstallClick = async () => {
  //   if (isIOS) {
  //     showIOSInstallInstructions()
  //     return
  //   }
  //
  //   if (deferredPrompt) {
  //     try {
  //       deferredPrompt.prompt()
  //       const choice = await deferredPrompt.userChoice
  //       if (choice && choice.outcome === "accepted") showSnackbar("در حال نصب اپلیکیشن...")
  //     } catch (err) {
  //       console.warn(err)
  //     }
  //     setDeferredPrompt(null)
  //     return
  //   }
  //
  //   showSnackbar("مرورگر شما از نصب خودکار پشتیبانی نمی‌کند")
  // }

  const showIOSInstallInstructions = () => {
    if (hasRef) {
      const downloadData = { type: "ios", timestamp: Date.now() }
      localStorage.setItem("pendingDownload", JSON.stringify(downloadData))
      router.push("/panel/auth/login")
      return
    }
    setShowIOSInstructions(true)
  }

  const handleCloseIOSInstructions = () => setShowIOSInstructions(false)
  const handleCloseSnackbar = () => setSnackbarOpen(false)

  /**
   * Smooth scroll function for navigation
   * @param {string} id - The section ID to scroll to
   */
  const scrollToSection = (id) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  // SEO Constants
  const canonicalUrl = "https://boomlex.ir/download"
  const shareImage = "https://api.boomlex.ir/logo/og-default.jpg"
  const siteName = "بوملکس"

  // Structured Data (JSON-LD) for SEO
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "بوملکس - اپلیکیشن املاک",
    "operatingSystem": "Android, iOS",
    "applicationCategory": "BusinessApplication",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "IRR"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "124"
    },
    "description": "دانلود اپلیکیشن املاک بوملکس برای خرید، فروش و اجاره ملک. مشاور املاک هوشمند در ایران.",
    "url": canonicalUrl,
    "image": shareImage
  }

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "بوملکس",
    "url": "https://boomlex.ir",
    "logo": "https://api.boomlex.ir/logo/logo.png",
    "sameAs": [
      "https://instagram.com/boomlex",
      "https://t.me/boomlex"
    ]
  }

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "بوملکس",
    "url": "https://boomlex.ir",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://boomlex.ir/search?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  }

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "چطور اپلیکیشن املاک بوملکس را دانلود کنم؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "برای دانلود اپلیکیشن املاک بوملکس، روی دکمه نصب در همین صفحه کلیک کنید یا از طریق کافه‌بازار و مایکت اقدام کنید."
        }
      },
      {
        "@type": "Question",
        "name": "آیا اپلیکیشن بوملکس رایگان است؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "بله، دانلود و استفاده از اپلیکیشن املاک بوملکس کاملاً رایگان است."
        }
      },
      {
        "@type": "Question",
        "name": "اپلیکیشن املاک بوملکس چه امکاناتی دارد؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "جستجوی هوشمند ملک، مشاهده قیمت‌های لحظه‌ای، محاسبه رهن و اجاره، محاسبه وام مسکن، و ارتباط مستقیم با مشاورین املاک."
        }
      }
    ]
  }

  return (
    <>
      <Head>
        <title>دانلود اپلیکیشن املاک بوملکس | دانلود اپ املاک هوشمند</title>
        <meta name="description" content="دانلود اپلیکیشن املاک بوملکس (Boomlex) برای خرید، فروش و اجاره ملک. مشاور املاک هوشمند در ایران با امکانات محاسبه وام، رهن و اجاره و جستجوی پیشرفته." />
        <meta name="keywords" content="دانلود اپ املاک, اپلیکیشن املاک, دانلود اپلیکیشن املاک بوملکس, مشاور املاک هوشمند, خرید و فروش ملک, اجاره خانه, اپلیکیشن خرید خانه, دانلود اپلیکیشن بوملکس" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
        <meta name="googlebot" content="index, follow, max-image-preview:large" />
        <meta name="author" content={siteName} />

        {/* Canonical & Alternate */}
        <link rel="canonical" href={canonicalUrl} />
        <link rel="alternate" href={canonicalUrl} hrefLang="fa" />

        {/* Open Graph */}
        <meta property="og:locale" content="fa_IR" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={siteName} />
        <meta property="og:title" content="دانلود اپلیکیشن املاک بوملکس | دانلود اپ املاک هوشمند" />
        <meta property="og:description" content="دانلود اپلیکیشن املاک بوملکس برای خرید، فروش و اجاره ملک. مشاور املاک هوشمند در ایران." />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={shareImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="بوملکس - مشاور املاک هوشمند" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="دانلود اپلیکیشن املاک بوملکس | دانلود اپ املاک هوشمند" />
        <meta name="twitter:description" content="دانلود اپلیکیشن املاک بوملکس برای خرید، فروش و اجاره ملک. مشاور املاک هوشمند در ایران." />
        <meta name="twitter:image" content={shareImage} />

        {/* Viewport & Theme */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
        <meta name="theme-color" content="#7a97ff" />
        <meta name="format-detection" content="telephone=yes" />
      </Head>

      {/* Structured Data (JSON-LD) */}
      <Script id="jsonld-app" type="application/ld+json" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <Script id="jsonld-org" type="application/ld+json" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
      <Script id="jsonld-website" type="application/ld+json" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <Script id="jsonld-faq" type="application/ld+json" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div
        ref={containerRef}
        className="h-screen w-screen overflow-y-auto snap-y snap-mandatory scroll-smooth snap-container"
      >
        {/* Header Title Above Cards */}
        <div className="w-full flex justify-center mt-6 mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-800 font-iransans">
            بوملکس، مشاور املاک هوشمند
          </h1>
        </div>
        {/* 
          SECTION 1: Hero Section 
          - Blue gradient background
          - Download button for Bazaar (Android) — direct/Myket/PWA disabled
          - Phone mockup on the right
        */}
        <HeroSection
          scrollToSection={scrollToSection}
          onDirectDownload={handleDirectDownload}
          onDownloadAction={handleDownloadAction}
          isIOS={isIOS}
          isStandalone={isStandalone}
          hasRef={hasRef}
        />

        {/* Mobile phone preview removed to avoid distortion on small screens */}

        {/* 
          SECTION 2: Features Section 
          - Gray background
          - Feature carousel with navigation
          - Phone mockup (hidden on mobile)
        */}
        <FeaturesSection />

        {/* 
          SECTION 3: Consultants Section 
          - Blue background with wave decoration
          - Phone mockup showing consultants list
          - Text content on the right
        */}
        <ConsultantsSection />

        {/* 
          SECTION 4: Contact Section 
          - White background
          - Logo with neon ring animation
          - Contact info and website link
        */}
        <ContactSection />

        {/* iOS Instruction Dialog */}
        <Dialog open={showIOSInstructions} onClose={handleCloseIOSInstructions} fullScreen={isMobile}>
          <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "iransans" }}>
            راهنمای نصب در iOS
            <IconButton onClick={handleCloseIOSInstructions}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers sx={{ direction: "rtl" }}>
            <p>برای نصب اپلیکیشن بوملکس بر روی دستگاه iOS:</p>
            <ol style={{ paddingRight: 20 }}>
              <li>در مرورگر Safari روی دکمه "اشتراک‌گذاری" بزنید.</li>
              <li>گزینه "Add to Home Screen" را انتخاب کنید.</li>
              <li>روی "Add" در بالای صفحه بزنید.</li>
            </ol>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseIOSInstructions} variant="contained" sx={{ backgroundColor: "#7a97ff", "&:hover": { backgroundColor: "#5a7eff" } }}>
              فهمیدم
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for messages */}
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={5000}
          onClose={handleCloseSnackbar}
          message={snackbarMessage}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          action={
            <IconButton size="small" color="inherit" onClick={handleCloseSnackbar}>
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        />
      </div>
    </>
  )
}