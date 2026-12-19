// pages/neighborhoods/[city]/[id].js
import React, { useState, useEffect, useMemo, useCallback } from "react";
import PropTypes from "prop-types";
import { useRouter } from "next/router";
import Head from "next/head";
import dynamic from "next/dynamic";
import Script from "next/script";
import Cookies from "js-cookie";
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import DirectionsIcon from "@mui/icons-material/Directions";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import Link from "next/link";
import axios from "axios";
import CallIcon from "@mui/icons-material/Call";

import ApartmentIcon from "@mui/icons-material/Apartment";
import KeyIcon from "@mui/icons-material/Key";
import HouseIcon from "@mui/icons-material/House";
import StorefrontIcon from "@mui/icons-material/Storefront";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import AgentSwiper from "../../../components/swipers/AgentSwiper";
import NeighborhoodPriceCard from "../../../components/cards/NeighborhoodPriceCard";

// -------------------- Helpers --------------------
const cleanText = (text) => {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(/&[a-z]+;/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

const cleanNumber = (value) => {
  if (value === null || value === undefined) return null;
  const num = String(value).replace(/[^\d.]/g, "");
  if (!num) return null;
  const n = Number(num);
  return Number.isFinite(n) ? n : null;
};

const generateMetaDescription = (details) => {
  if (details.seo_description) return details.seo_description;
  let description = details.description || "";
  if (description.length > 160) return description.substring(0, 157) + "...";
  if (description.length < 50) {
    return `${details.name} در ${details.city_name || details.city || "ایران"}. اطلاعات محله، میانگین قیمت آپارتمان نوساز، دسته‌بندی‌ها و مشاورین املاک فعال در ${details.name} | بوملکس`;
  }
  return description;
};

const generatePageTitle = (details) => {
  if (details.seo_title) return details.seo_title;
  const neighborhoodName = cleanText(details.name || "");
  const cityName = cleanText(details.city_name || "");
  const base = neighborhoodName ? neighborhoodName : "محله";
  return `${base}${cityName ? ` در ${cityName}` : ""} | بوملکس`.replace(/\s+/g, " ").trim();
};

// -------------------- Dynamic Components --------------------
const WorkerMedia = dynamic(() => import("../../../components/workers/WorkerMedia"), {
  ssr: true,
  loading: () => (
    <div style={{ height: 400, backgroundColor: "#f5f5f5", borderRadius: "8px", overflow: "hidden" }} />
  ),
});

const ComplexDetails = dynamic(() => import("../../../components/workers/ComplexDetails"), {
  ssr: true,
  loading: () => (
    <div style={{ height: 300, backgroundColor: "#f5f5f5", borderRadius: "8px", overflow: "hidden" }} />
  ),
});

const LocationNoSsr = dynamic(() => import("../../../components/map/Location"), {
  ssr: false,
  loading: () => (
    <div style={{ height: 300, backgroundColor: "#f5f5f5", borderRadius: "8px" }} />
  ),
});

import WorkerRealstateCard from "../../../components/cards/realestate/WorkerRealstateCard";
import Breadcrumb from "../../../components/common/Breadcrumb";

import Styles from "../../../components/styles/WorkerSingle.module.css";

const CategoryCard = styled(Paper)(({ theme }) => ({
  padding: "24px",
  borderRadius: 16,
  border: "1px solid #e6e9f0",
  backgroundColor: "#ffffff",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textDecoration: "none",
  color: "inherit",
  transition: "all 0.2s ease",
  cursor: "pointer",
  height: "100%",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: "0 12px 30px rgba(122, 151, 255, 0.15)",
    borderColor: "#7a97ff",
  },
}));

const getCategoryIcon = (name) => {
  if (name.includes("خرید آپارتمان") || name.includes("اجاره آپارتمان"))
    return <ApartmentIcon style={{ color: "#7a97ff", fontSize: 36 }} />;
  if (name.includes("ویلا") || name.includes("ویلایی"))
    return <HouseIcon style={{ color: "#c2410c", fontSize: 36 }} />;
  if (name.includes("مغازه") || name.includes("تجاری"))
    return <StorefrontIcon style={{ color: "#15803d", fontSize: 36 }} />;
  return <HomeWorkIcon style={{ color: "#6b7280", fontSize: 36 }} />;
};

const MemoizedWorkerRealstateCard = React.memo(WorkerRealstateCard);

const WorkerSingle = (props) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  const router = useRouter();

  const { details, cleanRealstate, images, videos, virtual_tours, properties, active_categories, related_agents } = useMemo(() => {
    const {
      details: rawDetails = {},
      properties: rawProperties = [],
      realstate: rawRealstate = {},
      active_categories: rawActiveCategories = [],
      related_agents: rawRelatedAgents = [],
      images: rawImages = [],
      videos: rawVideos = [],
      virtual_tours: rawVirtualTours = [],
    } = props;

    const cleanedDetails = {
      ...rawDetails,
      name: cleanText(rawDetails.name || ""),
      category_name: cleanText(rawDetails.category_name || ""),
      region: cleanText(rawDetails.region || ""),
      city: cleanText(rawDetails.city || ""),
      city_name: cleanText(rawDetails.city_name || ""),
      neighbourhood: cleanText(rawDetails.neighbourhood || ""),
      address: cleanText(rawDetails.address || ""),
      description: cleanText(rawDetails.description || ""),
      seo_title: rawDetails.seo_title || "",
      seo_description: rawDetails.seo_description || "",
      seo_keywords: rawDetails.seo_keywords || "",
      city_slug: rawDetails.city_slug || "",
      category_eng_name: rawDetails.category_eng_name || "",
      eng_name: rawDetails.eng_name || "",
      latitude: rawDetails.latitude ?? null,
      longitude: rawDetails.longitude ?? null,
    };

    const cleanedRealstate = rawRealstate
      ? { ...rawRealstate, name: cleanText(rawRealstate.name || ""), slug: rawRealstate.slug || "" }
      : {};

    return {
      details: cleanedDetails,
      cleanRealstate: cleanedRealstate,
      images: rawImages || [],
      videos: rawVideos || [],
      virtual_tours: rawVirtualTours || [],
      properties: rawProperties || [],
      active_categories: rawActiveCategories || [],
      related_agents: rawRelatedAgents || [],
    };
  }, [props]);

  // -------- SEO data --------
  const seoData = useMemo(() => {
    const pageTitle = generatePageTitle(details);
    const metaDescription = generateMetaDescription(details);
    const keywords = details.seo_keywords || [
      details.name,
      details.neighbourhood,
      details.city_name,
      "محله",
      "املاک",
      "خرید",
      "فروش",
      "اجاره",
      "میانگین قیمت",
      "آپارتمان نوساز",
    ].filter(Boolean).join("، ");

    // 👇 FIX: prefer the city param from the URL over the API value
    const citySlug = props.city || details.city_slug || "tehran";
    const neighborhoodSlug = props.id || details.eng_name || "";

    const canonicalUrl = `https://boomlex.ir/neighborhoods/${citySlug}/${neighborhoodSlug}`;

    const shareImage =
      details.thumb ||
      (Array.isArray(images) && images[0]?.url) ||
      "https://api.boomlex.ir/logo/og-default.jpg";

    const siteName = "بوملکس";

    return {
      pageTitle,
      metaDescription,
      keywords,
      canonicalUrl,
      shareImage,
      siteName,
      citySlug,
      neighborhoodSlug,
    };
  }, [details, images, props.city, props.id]);

  // -------- Schema JSON-LD --------
  const structuredData = useMemo(() => {
    const canonicalUrl = seoData.canonicalUrl;
    const breadcrumbId = `${canonicalUrl}#breadcrumb`;
    const placeId = `${canonicalUrl}#place`;
    const webPageId = `${canonicalUrl}#page`;

    const breadcrumbSchema = {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: "https://boomlex.ir" },
        {
          "@type": "ListItem",
          position: 2,
          name: details.city_name || "شهر",
          item: `https://boomlex.ir/${seoData.citySlug}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: `محله‌های ${details.city_name || ""}`.trim(),
          item: `https://boomlex.ir/neighborhoods/${seoData.citySlug}`,
        },
        {
          "@type": "ListItem",
          position: 4,
          name: details.name || "محله",
          item: canonicalUrl,
        },
      ],
    };

    const placeSchema = {
      "@type": "Place",
      "@id": placeId,
      name: details.name || undefined,
      description: seoData.metaDescription,
      url: canonicalUrl,
      ...(details.latitude && details.longitude
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: Number(details.latitude),
              longitude: Number(details.longitude),
            },
          }
        : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: details.city_name || details.city || "",
        addressCountry: "IR",
      },
      ...(Array.isArray(images) && images.length
        ? {
            image: images
              .map((img) => (typeof img === "string" ? img : img?.url || img?.image || null))
              .filter(Boolean)
              .slice(0, 5),
          }
        : {}),
    };

    const webPageSchema = {
      "@type": "WebPage",
      "@id": webPageId,
      url: canonicalUrl,
      name: seoData.pageTitle,
      description: seoData.metaDescription,
      inLanguage: "fa-IR",
      isPartOf: { "@id": "https://boomlex.ir/#website" },
      mainEntity: { "@id": placeId },
      breadcrumb: { "@id": breadcrumbId },
    };

    return {
      "@context": "https://schema.org",
      "@graph": [webPageSchema, placeSchema, breadcrumbSchema],
    };
  }, [seoData, details, images]);

  useEffect(() => {
    try {
      const favorited = Cookies.get("favorited");
      if (favorited) {
        const favoriteItems = JSON.parse(favorited);
        setIsFavorite(Array.isArray(favoriteItems) && favoriteItems.includes(details.id));
      }
    } catch (error) {
      console.error("Favorites load failed:", error);
    }

    const updateHistory = () => {
      try {
        let history = Cookies.get("history") || "[]";
        let historyItems = JSON.parse(history);
        if (!Array.isArray(historyItems)) historyItems = [];
        historyItems = historyItems.filter((item) => item !== details.id);
        historyItems.push(details.id);
        if (historyItems.length > 10) historyItems = historyItems.slice(-10);
        Cookies.set("history", JSON.stringify(historyItems), { expires: 30 });
      } catch (error) {
        console.error("History update failed:", error);
      }
    };

    const t = setTimeout(updateHistory, 1500);
    return () => clearTimeout(t);
  }, [details.id]);

  const handlePropertyCall = async () => {
    const phone = cleanRealstate?.phone || details.cellphone;
    try {
      await axios.post("https://api.boomlex.ir/api/track/worker-call", { worker_id: details.id });
    } catch (error) {
      console.error("Worker call tracking failed:", error);
    }
    if (phone) window.location.href = `tel:${phone}`;
  };

  const toggleFavorite = useCallback(() => {
    try {
      let favorited = Cookies.get("favorited") || "[]";
      let favoriteItems = JSON.parse(favorited);
      if (!Array.isArray(favoriteItems)) favoriteItems = [];

      if (isFavorite) {
        favoriteItems = favoriteItems.filter((item) => item !== details.id);
      } else {
        if (!favoriteItems.includes(details.id)) {
          favoriteItems.push(details.id);
          if (favoriteItems.length > 20) favoriteItems = favoriteItems.slice(-20);
        }
      }

      Cookies.set("favorited", JSON.stringify(favoriteItems), { expires: 365 });
      setIsFavorite((prev) => !prev);
    } catch (error) {
      console.error("Failed to update favorites:", error);
    }
  }, [isFavorite, details.id]);

  const openDirections = useCallback(() => {
    if (details.latitude && details.longitude) {
      window.open(`https://maps.google.com/?q=${details.latitude},${details.longitude}`, "_blank", "noopener,noreferrer");
    } else if (details.address) {
      window.open(`https://maps.google.com/?q=${encodeURIComponent(details.address)}`, "_blank", "noopener,noreferrer");
    }
  }, [details.latitude, details.longitude, details.address]);

  return (
    <>
      <Head>
        <link rel="preconnect" href="https://api.boomlex.ir" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.boomlex.ir" />
        <link rel="preconnect" href="https://maps.googleapis.com" />
        {details.thumb && <link rel="preload" as="image" href={details.thumb} fetchPriority="high" />}

        <title>{seoData.pageTitle}</title>
        <meta name="description" content={seoData.metaDescription} />
        <meta name="keywords" content={seoData.keywords} />
        <meta name="author" content={cleanRealstate?.name || seoData.siteName} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
        <meta name="googlebot" content="index, follow, max-image-preview:large" />

        <link rel="canonical" href={seoData.canonicalUrl} />
        <link rel="alternate" href={seoData.canonicalUrl} hrefLang="fa-IR" />
        <link rel="alternate" href={seoData.canonicalUrl} hrefLang="x-default" />

        <meta property="og:locale" content="fa_IR" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={seoData.siteName} />
        <meta property="og:title" content={seoData.pageTitle} />
        <meta property="og:description" content={seoData.metaDescription} />
        <meta property="og:url" content={seoData.canonicalUrl} />
        <meta property="og:image" content={seoData.shareImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={details.name || seoData.pageTitle} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoData.pageTitle} />
        <meta name="twitter:description" content={seoData.metaDescription} />
        <meta name="twitter:image" content={seoData.shareImage} />

        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
        <meta name="format-detection" content="telephone=yes" />
        <meta name="theme-color" content="#7a97ff" />
      </Head>

      <Script
        id="jsonld-neighborhood"
        type="application/ld+json"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className={`${Styles["scroll-div"]} ${Styles["worker-single"]} worker-single-page`} style={{ margin: "10px 20px", minHeight: "100vh" }}>
        <div style={{ marginBottom: 12, fontSize: 14, color: "#666" }}>
          <Link href="/" style={{ color: "#666", textDecoration: "none" }}>خانه</Link>
          <span style={{ margin: "0 8px" }}>›</span>
          <Link href={`/${seoData.citySlug}`} style={{ color: "#666", textDecoration: "none" }}>
            {details.city_name || details.city || "شهر"}
          </Link>
          <span style={{ margin: "0 8px" }}>›</span>
          <Link href={`/neighborhoods/${seoData.citySlug}`} style={{ color: "#666", textDecoration: "none" }}>
            محله‌های {details.city_name || ""}
          </Link>
          <span style={{ margin: "0 8px" }}>›</span>
          <span style={{ color: "#7a97ff", fontWeight: 700 }}>{details.name}</span>
        </div>

        <Box sx={{ flexGrow: 1 }}>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={12} md={5}>
              <div className={Styles["media-wrapper"]}>
                <WorkerMedia details={details} images={images} videos={videos} virtual_tours={virtual_tours} />
                <button className={Styles["favorite-icon"]} onClick={toggleFavorite} aria-label={isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"} style={{ position: "absolute", top: 10, right: 10, background: "white", border: "none", borderRadius: "50%", width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.15)", zIndex: 10 }}>
                  {isFavorite ? <FavoriteIcon style={{ color: "#7a97ff" }} /> : <FavoriteBorderIcon style={{ color: "#666" }} />}
                </button>
              </div>

              <Box sx={{ display: { xs: "none", md: "block" }, mt: 3 }}>
                <h2 className={Styles["title"]} style={{ fontSize: "18px", marginBottom: "12px" }}>موقعیت روی نقشه</h2>
                <button onClick={() => setMapModalOpen(true)} style={{ cursor: "pointer", width: "100%", border: "none", padding: 0, background: "none", position: "relative", borderRadius: "8px", overflow: "hidden", border: "1px solid #e0e0e0" }} className="map-container" aria-label="نمایش موقعیت روی نقشه">
                  <LocationNoSsr details={details} />
                </button>
              </Box>

              {cleanRealstate.id && (
                <Box sx={{ display: { xs: "none", md: "block" }, mt: 3 }}>
                  <Link href={`/realestates/${cleanRealstate.id}`} passHref legacyBehavior prefetch={false}>
                    <MemoizedWorkerRealstateCard realstate={cleanRealstate} />
                  </Link>
                </Box>
              )}
            </Grid>

            <Grid item xs={12} md={7}>
              <div className={Styles["worker-single-details"]}>
                <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                  {details.is_special && <span style={{ backgroundColor: "#ff9800", color: "#fff", padding: "4px 12px", borderRadius: "4px", fontSize: "14px", fontWeight: "bold" }}>آگهی ویژه</span>}
                  {details.is_urgent && <span style={{ backgroundColor: "#fff3e0", color: "#e65100", padding: "4px 12px", borderRadius: "4px", fontSize: "14px", fontWeight: "bold" }}>آگهی فوری</span>}
                </div>

                <ComplexDetails isFavorite={isFavorite} onFavoriteToggle={toggleFavorite} details={details} properties={properties} realstate={cleanRealstate} />
              </div>

              {(details.new_build_min_price != null || details.new_build_max_price != null) && (
                <div style={{ marginBottom: "16px" }}>
                  <NeighborhoodPriceCard
                    neighborhoodName={details.name}
                    minPrice={details.new_build_min_price}
                    maxPrice={details.new_build_max_price}
                    updatedAt={details.price_updated_at_human}
                    variant="full"
                  />
                </div>
              )}

              <Box sx={{ display: { xs: "block", md: "none" }, mt: 3 }}>
                <h2 className={Styles["title"]} style={{ fontSize: "18px", marginBottom: "12px" }}>موقعیت روی نقشه</h2>
                <button onClick={() => setMapModalOpen(true)} style={{ cursor: "pointer", width: "100%", border: "none", padding: 0, background: "none", position: "relative", borderRadius: "8px", overflow: "hidden", border: "1px solid #e0e0e0" }} className="map-container" aria-label="نمایش موقعیت روی نقشه">
                  <LocationNoSsr details={details} />
                </button>
              </Box>

              {cleanRealstate.id && (
                <Box sx={{ display: { xs: "block", md: "none" }, mt: 3 }}>
                  <Link href={`/realestates/${cleanRealstate.id}`} passHref legacyBehavior prefetch={false}>
                    <MemoizedWorkerRealstateCard realstate={cleanRealstate} />
                  </Link>
                </Box>
              )}
            </Grid>
          </Grid>
        </Box>

        {(cleanRealstate?.phone || details.cellphone) && (
          <Box sx={{ display: { xs: "block", md: "none" }, position: "fixed", bottom: 0, left: 0, right: 0, padding: "16px 20px", backgroundColor: "rgba(255, 255, 255, 0.95)", backdropFilter: "blur(10px)", boxShadow: "0 -2px 20px rgba(0,0,0,0.1)", zIndex: 10001, transform: "translateZ(0)" }} className="sticky-call-button">
            <div onClick={(e) => { e.preventDefault(); handlePropertyCall(); }} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", padding: "14px 16px", background: "linear-gradient(135deg, #7a97ff 0%, #d84343 100%)", color: "#fff", border: "none", borderRadius: "12px", textDecoration: "none", fontWeight: "700", fontSize: "18px", cursor: "pointer", transition: "all 0.2s", width: "100%", boxShadow: "0 4px 12px rgba(15, 180, 187, 0.3)", WebkitTapHighlightColor: "transparent" }} aria-label={`تماس با ${cleanRealstate?.name || details.name}`}>
              <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#7a97ff", display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 36px", boxShadow: "0 2px 6px rgba(0,0,0,0.2)" }}>
                <CallIcon style={{ fontSize: "20px", color: "#fff" }} />
              </div>
              <span style={{ lineHeight: 1 }}>تماس: {cleanRealstate?.phone || details.cellphone}</span>
            </div>
          </Box>
        )}

        <Dialog open={mapModalOpen} onClose={() => setMapModalOpen(false)} maxWidth="lg" fullWidth sx={{ "& .MuiDialog-paper": { height: "90vh", maxHeight: "90vh", margin: { xs: "10px", sm: "20px" } } }} aria-labelledby="map-dialog-title">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", backgroundColor: "#f5f5f5", borderBottom: "1px solid #ddd" }}>
            <IconButton onClick={openDirections} title="مسیریابی در Google Maps" aria-label="مسیریابی در Google Maps" sx={{ color: "#7a97ff" }}><DirectionsIcon /></IconButton>
            <IconButton onClick={() => setMapModalOpen(false)} aria-label="بستن نقشه" sx={{ color: "#666" }}><CloseIcon /></IconButton>
          </div>
          <DialogContent sx={{ padding: 0, height: "calc(100% - 64px)" }}>
            <LocationNoSsr details={details} mapHeight="100%" />
          </DialogContent>
        </Dialog>

        <div style={{ marginTop: "50px", marginBottom: "40px" }}>
          <h2 className={Styles["title"]} style={{ fontSize: "22px", marginBottom: "20px", textAlign: "center", color: "#1f2937" }}>
            جستجو در {details.name}
          </h2>
          {active_categories.length > 0 ? (
            <Grid container spacing={3} justifyContent="center">
              {active_categories.map((cat) => (
                <Grid item xs={12} sm={6} md={4} key={cat.id}>
                  <a href={cat.url} style={{ textDecoration: "none", display: "block", height: "100%" }}>
                    <CategoryCard elevation={0}>
                      <div style={{ marginBottom: 16 }}>{getCategoryIcon(cat.name)}</div>
                      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#374151", textAlign: "center" }}>{cat.name}</h3>
                      <p style={{ margin: "8px 0 16px", fontSize: 14, color: "#7a97ff", fontWeight: 600 }}>{cat.total_count} آگهی فعال</p>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, color: "#7a97ff", padding: "6px 12px", borderRadius: 20, backgroundColor: "#f0f4ff" }}>
                        مشاهده ملک‌ها
                        <ArrowBackIcon style={{ fontSize: 16 }} />
                      </span>
                    </CategoryCard>
                  </a>
                </Grid>
              ))}
            </Grid>
          ) : (
            <div style={{ textAlign: "center", padding: "40px 20px", backgroundColor: "#f9f9f9", borderRadius: "8px" }}>
              <p style={{ color: "#666", fontSize: "16px" }}>هنوز آگهی فعالی در این محله ثبت نشده است.</p>
            </div>
          )}
        </div>

        <div style={{ marginTop: "40px", marginBottom: "40px" }}>
          <h2 className={Styles["title"]} style={{ fontSize: "22px", marginBottom: "20px", textAlign: "center", color: "#1f2937" }}>
            مشاورین فعال بوملکس در {details.name}
          </h2>
          {related_agents && related_agents.length > 0 ? (
            <AgentSwiper agents={related_agents} />
          ) : (
            <div style={{ textAlign: "center", padding: "40px 20px", backgroundColor: "#f9f9f9", borderRadius: "8px" }}>
              <p style={{ color: "#666", fontSize: "16px" }}>مشاور فعالی برای این محله وجود ندارد</p>
            </div>
          )}
        </div>
      </div>

      {isNavigating && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(255, 255, 255, 0.9)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 99999, backdropFilter: "blur(4px)" }}>
          <div style={{ width: 70, height: 70, borderRadius: "50%", background: "linear-gradient(90deg, #7a97ff 25%, #d84343 50%, #7a97ff 75%)", backgroundSize: "200% 100%", animation: "spin 1s infinite linear", boxShadow: "0 4px 20px rgba(15, 180, 187, 0.3)" }} />
        </div>
      )}

      <style jsx global>{`
        @keyframes shine { 0% { background-position: -200px 0; } 100% { background-position: calc(200px + 100%) 0; } }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .worker-single-page .swiper { padding: 0 !important; }
        .map-container { transition: transform 0.2s; }
        .map-container:hover { transform: scale(1.02); }
        .map-container:focus-visible { outline: 2px solid #7a97ff; outline-offset: 2px; }
        .favorite-icon { transition: transform 0.2s; }
        .favorite-icon:hover { transform: scale(1.1); }
        .favorite-icon:active { transform: scale(0.95); }
        @media (max-width: 600px) { .worker-single-page { margin: 0 10px !important; } }
      `}</style>
    </>
  );
};

WorkerSingle.propTypes = {
  city: PropTypes.string,
  id: PropTypes.string,
  details: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string,
    category_name: PropTypes.string,
    region: PropTypes.string,
    city: PropTypes.string,
    city_name: PropTypes.string,
    neighbourhood: PropTypes.string,
    address: PropTypes.string,
    description: PropTypes.string,
    thumb: PropTypes.string,
    phone: PropTypes.string,
    cellphone: PropTypes.string,
    email: PropTypes.string,
    latitude: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    longitude: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    created_at: PropTypes.string,
    updated_at: PropTypes.string,
    city_slug: PropTypes.string,
    category_eng_name: PropTypes.string,
    eng_name: PropTypes.string,
    seo_title: PropTypes.string,
    seo_description: PropTypes.string,
    seo_keywords: PropTypes.string,
  }),
  images: PropTypes.array,
  videos: PropTypes.array,
  virtual_tours: PropTypes.array,
  properties: PropTypes.array,
  realstate: PropTypes.object,
  active_categories: PropTypes.array,
  related_agents: PropTypes.array,
};

export async function getServerSideProps(context) {
  const { params, res } = context;
  const { city, id } = params;

  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.setHeader("X-Robots-Tag", "index, follow");
  res.setHeader("X-Content-Type-Options", "nosniff");

  try {
    const response = await axios.get(`https://api.boomlex.ir/api/neighborhoods/${id}`, {
      timeout: 15000,
      headers: { Accept: "application/json" },
    });

    const data = response.data;

    if (!data?.details?.id || !data?.details?.name) {
      return { notFound: true };
    }

    return {
      props: {
        city,
        id,
        details: data.details || {},
        images: data.images || [],
        videos: data.videos || [],
        virtual_tours: data.virtual_tours || [],
        properties: data.properties || [],
        realstate: data.realstate || {},
        active_categories: data.active_categories || [],
        related_agents: data.related_agents || [],
      },
    };
  } catch (error) {
    console.error("Error fetching neighborhood data:", error?.message || error);
    return { notFound: true };
  }
}

export default React.memo(WorkerSingle);