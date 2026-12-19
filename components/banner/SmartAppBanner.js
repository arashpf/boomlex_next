import { useState, useEffect } from "react";
import { isMobile } from "react-device-detect";
import Cookies from "js-cookie";
import { useRouter } from "next/router";

const SmartAppBanner = () => {
  const router = useRouter();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const checkIfInstalled = () => {
      
      const timeout = setTimeout(() => {
        // Show banner only if the app is NOT installed and user hasn't hidden it
        if (!Cookies.get("hideAppBanner")) {
          setShowBanner(true);
        }
      }, 1000);

      // Try opening the app using deep linking (kept commented as in original)
      // window.location.href = "ajour://";

      return () => clearTimeout(timeout);
    };

    // Only run on mobile devices
    if (isMobile) {
      checkIfInstalled();
    }
  }, []);

  const closeBanner = () => {
    setShowBanner(false);
    Cookies.set("hideAppBanner", "true", { expires: 7 }); // Remember user choice for 7 days
  };

  const handleDownloadClick = (e) => {
    e.preventDefault();
    router.push("/download");
    closeBanner();
  };

  if (!showBanner) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "75px", // فاصله از پایین برای قرار نگرفتن روی منوی موبایل
        left: "16px",
        right: "16px",
        maxWidth: "600px",
        margin: "0 auto",
        backgroundColor: "#ffffff",
        border: ".5px solid #7a97ff",
        borderRadius: "10px",
        padding: "14px 16px",
        boxShadow: "0 8px 24px rgba(122, 151, 255, 0.15)",
        zIndex: 10005,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        direction: "rtl",
        fontFamily: "iransans, Arial, sans-serif",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "2px", flex: 1 }}>
        <h3
          style={{
            margin: 0,
            fontSize: "15px",
            fontWeight: 800,
            color: "#1f2937",
          }}
        >
          دانلود اپلیکیشن بوملکس
        </h3>
        <p
          style={{
            margin: 0,
            fontSize: "12px",
            color: "#6b7280",
          }}
        >
             سرعت و امکانات  رایگان بیشتر در اپلیکیشن بوملکس
        </p>
      </div>

      <a
        href="/download"
        onClick={handleDownloadClick}
        style={{
          backgroundColor: "#7a97ff",
          color: "#ffffff",
          padding: "8px 16px",
          borderRadius: "10px",
          fontSize: "13px",
          fontWeight: 700,
          textDecoration: "none",
          whiteSpace: "nowrap",
          transition: "background 0.2s",
        }}
      >
        نصب می‌کنم
      </a>

      <button
        onClick={closeBanner}
        aria-label="بستن بنر"
        style={{
          background: "transparent",
          border: "none",
          color: "#9ca3af",
          fontSize: "18px",
          cursor: "pointer",
          padding: "4px",
          lineHeight: 1,
          marginLeft: "-4px",
        }}
      >
        ✖
      </button>
    </div>
  );
};

export default SmartAppBanner;