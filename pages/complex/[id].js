// pages/complex/[id].jsx
import React, { useState, useEffect, useMemo, useCallback } from "react";
import PropTypes from "prop-types";
import { useRouter } from "next/router";
import Head from "next/head";
import dynamic from "next/dynamic";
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

// -------------------- Helpers --------------------
const PRICE_IS_TOMAN = true; // set false if API returns Rial already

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

const toIRR = (value) => {
  const n = cleanNumber(value);
  if (!n) return null;
  return PRICE_IS_TOMAN ? n * 10 : n;
};

const safeEncodeUrl = (raw) => {
  if (!raw || typeof raw !== "string") return null;
  try {
    return encodeURI(raw);
  } catch {
    return raw;
  }
};

const toIsoDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
};

const generateMetaDescription = (details) => {
  if (details.seo_description) return details.seo_description;
  let description = details.description || "";
  if (description.length > 160) return description.substring(0, 157) + "...";
  if (description.length < 50) {
    return `${details.name} - ${details.category_name} در ${details.region || details.city}. برای مشاوره و راهنمایی در زمینه خرید، فروش و اجاره ملک در ${details.city}.`;
  }
  return description;
};

const generatePageTitle = (details) => {
  if (details.seo_title) return details.seo_title;
  const parts = [details.name];
  if (details.category_name) parts.push(details.category_name);
  if (details.city) parts.push(`در ${details.city}`);
  if (details.region && details.region !== details.city) parts.push(details.region);
  parts.push("| بوملکس");
  return parts.join(" - ");
};

const getPropertyType = (details) => {
  const text = `${details.category_name || ""} ${details.name || ""}`.toLowerCase();
  if (text.includes("آپارتمان") || text.includes("apartment")) return "Apartment";
  if (text.includes("ویلا") || text.includes("villa")) return "House";
  if (text.includes("خانه") || text.includes("house")) return "House";
  return "Residence";
};

// -------------------- Dynamic Components --------------------
const WorkerMedia = dynamic(() => import("../../components/workers/WorkerMedia"), {
  ssr: true,
  loading: () => (
    <div
      style={{
        height: 400,
        backgroundColor: "#f5f5f5",
        borderRadius: "8px",
        overflow: "hidden",
      }}
    />
  ),
});

const ComplexDetails = dynamic(() => import("../../components/workers/ComplexDetails"), {
  ssr: true,
  loading: () => (
    <div
      style={{
        height: 300,
        backgroundColor: "#f5f5f5",
        borderRadius: "8px",
        overflow: "hidden",
      }}
    />
  ),
});

const LocationNoSsr = dynamic(() => import("../../components/map/Location"), {
  ssr: false,
  loading: () => (
    <div
      style={{ height: 300, backgroundColor: "#f5f5f5", borderRadius: "8px" }}
    />
  ),
});

import WorkerCard from "../../components/cards/WorkerCard";
import WorkerRealstateCard from "../../components/cards/realestate/WorkerRealstateCard";
import LazyLoader from "../../components/lazyLoader/Loading";
import Breadcrumb from "../../components/common/Breadcrumb";

import Styles from "../../components/styles/WorkerSingle.module.css";

const MemoizedWorkerCard = React.memo(WorkerCard);
const MemoizedWorkerRealstateCard = React.memo(WorkerRealstateCard);

const WorkerSingle = (props) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  const router = useRouter();

  // -------- Clean props (SSR-safe) --------
  const {
    details,
    cleanRealstate,
    images,
    videos,
    virtual_tours,
    properties,
    relateds,
  } = useMemo(() => {
    const {
      details: rawDetails = {},
      properties: rawProperties = [],
      realstate: rawRealstate = {},
      relateds: rawRelateds = [],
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
      neighbourhood: cleanText(rawDetails.neighbourhood || ""),
      address: cleanText(rawDetails.address || ""),
      description: cleanText(rawDetails.description || ""),
      seo_title: rawDetails.seo_title || "",
      seo_description: rawDetails.seo_description || "",
      seo_keywords: rawDetails.seo_keywords || "",
      city_slug: rawDetails.city_slug || rawDetails.city || "tehran",
      category_eng_name: rawDetails.category_eng_name || "",
      latitude: rawDetails.latitude ?? null,
      longitude: rawDetails.longitude ?? null,
      lat: rawDetails.lat ?? null,
      long: rawDetails.long ?? null,
    };

    const cleanedRealstate = rawRealstate
      ? {
          ...rawRealstate,
          name: cleanText(rawRealstate.name || ""),
          slug: rawRealstate.slug || "",
        }
      : {};

    return {
      details: cleanedDetails,
      cleanRealstate: cleanedRealstate,
      images: rawImages || [],
      videos: rawVideos || [],
      virtual_tours: rawVirtualTours || [],
      properties: rawProperties || [],
      relateds: rawRelateds || [],
    };
  }, [props]);

  // -------- SEO data --------
  const seoData = useMemo(() => {
    const pageTitle = generatePageTitle(details);
    const metaDescription = generateMetaDescription(details);
    const keywords =
      details.seo_keywords ||
      [
        details.name,
        details.category_name,
        details.city,
        details.region,
        details.neighbourhood,
        "املاک",
        "خرید",
        "فروش",
        "اجاره",
      ]
        .filter(Boolean)
        .join("، ");

    const id = details.id || router.query.id;
    const canonicalUrl = id
      ? `https://boomlex.ir/complex/${id}`
      : "https://boomlex.ir";

    const shareImage =
      safeEncodeUrl(details.thumb) ||
      "https://api.boomlex.ir/logo/og-default.jpg";

    return {
      pageTitle,
      metaDescription,
      keywords,
      canonicalUrl,
      shareImage,
      siteName: "بوملکس",
    };
  }, [details, router.query.id]);

  // -------- Schema JSON-LD --------
  const structuredData = useMemo(() => {
    const canonicalUrl = seoData.canonicalUrl;

    const imagesForSchema = Array.isArray(images)
      ? images
          .map((img) => {
            const raw =
              typeof img === "string"
                ? img
                : img?.url || img?.image || img?.thumb || null;
            return safeEncodeUrl(raw);
          })
          .filter(Boolean)
      : [];

    if (details.thumb) {
      const encodedThumb = safeEncodeUrl(details.thumb);
      if (encodedThumb && !imagesForSchema.includes(encodedThumb)) {
        imagesForSchema.unshift(encodedThumb);
      }
    }

    const propertyType = getPropertyType(details);

    const lat =
      details.latitude !== null
        ? Number(details.latitude)
        : details.lat !== null
        ? Number(details.lat)
        : null;
    const lng =
      details.longitude !== null
        ? Number(details.longitude)
        : details.long !== null
        ? Number(details.long)
        : null;
    const hasGeo = Number.isFinite(lat) && Number.isFinite(lng);

    const datePosted = toIsoDate(details.created_at);
    const dateModified = toIsoDate(details.updated_at);

    // 1) ApartmentComplex / Place entity for the project itself
    const complexSchema = {
      "@context": "https://schema.org",
      "@type": "ApartmentComplex",
      "@id": `${canonicalUrl}#complex`,
      name: details.name || "مجتمع مسکونی",
      description: seoData.metaDescription,
      url: canonicalUrl,
      ...(imagesForSchema.length ? { image: imagesForSchema.slice(0, 10) } : {}),
      ...(details.address || details.city
        ? {
            address: {
              "@type": "PostalAddress",
              streetAddress:
                details.address || details.neighbourhood || "",
              addressLocality: details.city || "",
              addressRegion: details.region || "",
              addressCountry: "IR",
            },
          }
        : {}),
      ...(hasGeo
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: lat,
              longitude: lng,
            },
            hasMap: `https://maps.google.com/?q=${lat},${lng}`,
          }
        : {}),
    };

    // 2) RealEstateListing wrapper (no invalid offers here — Product/Offer is inside ItemList)
    const listingSchema = {
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      "@id": `${canonicalUrl}#listing`,
      url: canonicalUrl,
      name:
        details.name ||
        `${details.category_name || "مجتمع"} در ${details.city || ""}`.trim(),
      description: seoData.metaDescription,
      ...(imagesForSchema.length ? { image: imagesForSchema.slice(0, 10) } : {}),
      ...(datePosted ? { datePosted } : {}),
      ...(dateModified ? { dateModified } : {}),
      ...(details.address || details.city
        ? {
            address: {
              "@type": "PostalAddress",
              streetAddress:
                details.address || details.neighbourhood || "",
              addressLocality: details.city || "",
              addressRegion: details.region || "",
              addressCountry: "IR",
            },
          }
        : {}),
      ...(hasGeo
        ? {
            geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lng },
            hasMap: `https://maps.google.com/?q=${lat},${lng}`,
          }
        : {}),
      mainEntity: {
        "@type": propertyType,
        name: details.name || undefined,
        ...(imagesForSchema.length
          ? { image: imagesForSchema.slice(0, 10) }
          : {}),
        ...(details.address || details.city
          ? {
              address: {
                "@type": "PostalAddress",
                streetAddress:
                  details.address || details.neighbourhood || "",
                addressLocality: details.city || "",
                addressRegion: details.region || "",
                addressCountry: "IR",
              },
            }
          : {}),
        ...(hasGeo
          ? { geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lng } }
          : {}),
      },
    };

    // 3) CollectionPage + ItemList for the properties in this complex
    //    Each item with a price becomes a Product+Offer so Google shows Product/Merchant snippets.
    //    hasMerchantReturnPolicy: MerchantReturnNotPermitted clears the yellow GSC warning.
    const listItems = (relateds || [])
      .slice(0, 10)
      .map((worker, index) => {
        const workerUrl = `https://boomlex.ir/worker/${worker.id}`;
        const workerName =
          cleanText(worker.name) ||
          `${details.name || "ملک"} در ${details.city || ""}`.trim();
        const price = toIRR(
          worker?.price ||
            worker?.specialvalue2 ||
            worker?.price_total ||
            worker?.amount
        );
        const image = safeEncodeUrl(
          worker?.thumb || worker?.image || imagesForSchema[0] || seoData.shareImage
        );

        if (!price) {
          return {
            "@type": "ListItem",
            position: index + 1,
            url: workerUrl,
            name: workerName,
          };
        }

        return {
          "@type": "ListItem",
          position: index + 1,
          url: workerUrl,
          item: {
            "@type": "Product",
            "@id": `${workerUrl}#product`,
            name: workerName,
            url: workerUrl,
            ...(image ? { image } : {}),
            category: details.category_name || "Real Estate",
            brand: { "@type": "Brand", name: "بوملکس" },
            offers: {
              "@type": "Offer",
              price,
              priceCurrency: "IRR",
              availability: "https://schema.org/InStock",
              url: workerUrl,
              priceValidUntil: "2027-12-31",
              hasMerchantReturnPolicy: {
                "@type": "MerchantReturnPolicy",
                applicableCountry: "IR",
                returnPolicyCategory:
                  "https://schema.org/MerchantReturnNotPermitted",
              },
              seller: {
                "@type": "RealEstateAgent",
                name: cleanRealstate?.name || "بوملکس",
              },
            },
          },
        };
      });

    const collectionSchema = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${canonicalUrl}#collection`,
      name: seoData.pageTitle,
      description: seoData.metaDescription,
      url: canonicalUrl,
      ...(imagesForSchema.length ? { image: imagesForSchema[0] } : {}),
      inLanguage: "fa-IR",
      isPartOf: {
        "@type": "WebSite",
        "@id": "https://boomlex.ir/#website",
        url: "https://boomlex.ir/",
        name: "بوملکس - مشاور املاک هوشمند",
      },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: (relateds || []).length,
        itemListElement: listItems,
      },
    };

    // 4) VideoObject for the complex video (if any)
    let videoSchema = null;
    if (Array.isArray(videos) && videos.length > 0) {
      const v = videos[0];
      const contentUrl = safeEncodeUrl(
        typeof v === "string" ? v : v?.url || v?.video || v?.file || null
      );
      const thumbUrl = safeEncodeUrl(
        typeof v === "object"
          ? v?.thumb || v?.thumbnail || v?.poster || imagesForSchema[0]
          : imagesForSchema[0]
      );
      if (contentUrl) {
        videoSchema = {
          "@context": "https://schema.org",
          "@type": "VideoObject",
          "@id": `${canonicalUrl}#video`,
          name: `${details.name || "مجتمع"} - ویدیو`,
          description: seoData.metaDescription,
          thumbnailUrl: thumbUrl || seoData.shareImage,
          uploadDate: datePosted || new Date().toISOString(),
          ...(dateModified ? { dateModified } : {}),
          contentUrl,
          embedUrl: canonicalUrl,
        };
      }
    }

    // 5) BreadcrumbList
    const breadcrumbItems = [
      {
        "@type": "ListItem",
        position: 1,
        name: "خانه",
        item: "https://boomlex.ir",
      },
    ];

    if (details.city) {
      breadcrumbItems.push({
        "@type": "ListItem",
        position: breadcrumbItems.length + 1,
        name: details.city,
        item: `https://boomlex.ir/${details.city_slug || "tehran"}`,
      });
    }

    if (details.name) {
      breadcrumbItems.push({
        "@type": "ListItem",
        position: breadcrumbItems.length + 1,
        name: details.name,
        item: canonicalUrl,
      });
    }

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems,
    };

    // 6) RealEstateAgent (if present)
    const agentSchema = cleanRealstate?.id
      ? {
          "@context": "https://schema.org",
          "@type": "RealEstateAgent",
          "@id": `${canonicalUrl}#agent`,
          name: cleanRealstate.name || "مشاور املاک",
          ...(cleanRealstate.phone ? { telephone: cleanRealstate.phone } : {}),
          url: `https://boomlex.ir/realestates/${cleanRealstate.id}?slug=${
            cleanRealstate.slug || ""
          }`,
        }
      : null;

    return {
      complexSchema,
      listingSchema,
      collectionSchema,
      videoSchema,
      breadcrumbSchema,
      agentSchema,
    };
  }, [seoData, details, images, videos, cleanRealstate, relateds]);

  // -------- Client-only favorites/history --------
  useEffect(() => {
    try {
      const favorited = Cookies.get("favorited");
      if (favorited) {
        const favoriteItems = JSON.parse(favorited);
        setIsFavorite(
          Array.isArray(favoriteItems) && favoriteItems.includes(details.id)
        );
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
      await axios.post("https://api.boomlex.ir/api/track/worker-call", {
        worker_id: details.id,
      });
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
          if (favoriteItems.length > 20)
            favoriteItems = favoriteItems.slice(-20);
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
      window.open(
        `https://maps.google.com/?q=${details.latitude},${details.longitude}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else if (details.lat && details.long) {
      window.open(
        `https://maps.google.com/?q=${details.lat},${details.long}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else if (details.address) {
      window.open(
        `https://maps.google.com/?q=${encodeURIComponent(details.address)}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
  }, [
    details.latitude,
    details.longitude,
    details.address,
    details.lat,
    details.long,
  ]);

  const renderRelatedWorkers = useCallback(() => {
    if (!Array.isArray(relateds) || relateds.length === 0) {
      return (
        <div
          style={{
            textAlign: "center",
            padding: "40px 20px",
            backgroundColor: "#f9f9f9",
            borderRadius: "8px",
            margin: "20px 0",
          }}
        >
          <p style={{ color: "#666", fontSize: "16px" }}>
            مورد مشابه دیگری در این منطقه یافت نشد
          </p>
        </div>
      );
    }
    return (
      <LazyLoader
        items={relateds}
        itemsPerPage={8}
        delay={300}
        renderItem={(worker) => (
          <Grid item md={4} xs={12} key={worker.id}>
            <div
              onClick={() => {
                setIsNavigating(true);
                window.location.href = `/worker/${worker.id}`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsNavigating(true);
                  window.location.href = `/worker/${worker.id}`;
                }
              }}
              role="link"
              tabIndex={0}
              style={{
                textDecoration: "none",
                color: "inherit",
                display: "block",
                height: "100%",
                cursor: "pointer",
              }}
              aria-label={`مشاهده ${worker.name}`}
            >
              <MemoizedWorkerCard worker={worker} />
            </div>
          </Grid>
        )}
        loadingComponent={
          <div
            style={{ textAlign: "center", padding: "30px", gridColumn: "1 / -1" }}
          >
            <div
              style={{
                display: "inline-block",
                width: 50,
                height: 50,
                borderRadius: "50%",
                background:
                  "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
                backgroundSize: "200% 100%",
                animation: "shine 1.5s infinite linear",
              }}
            />
          </div>
        }
        endComponent={
          <div
            style={{
              textAlign: "center",
              padding: "20px",
              color: "#666",
              gridColumn: "1 / -1",
              fontSize: "14px",
            }}
          >
            همه موارد مشابه بارگذاری شدند
          </div>
        }
        grid={true}
        gridProps={{ spacing: 2 }}
        itemProps={{ xl: 3, md: 4, xs: 12 }}
      />
    );
  }, [relateds]);

  return (
    <>
      <Head>
        <link
          rel="preconnect"
          href="https://api.boomlex.ir"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://api.boomlex.ir" />
        <link rel="preconnect" href="https://maps.googleapis.com" />
        {details.thumb && (
          <link
            rel="preload"
            as="image"
            href={safeEncodeUrl(details.thumb)}
            fetchPriority="high"
          />
        )}

        <title>{seoData.pageTitle}</title>
        <meta name="description" content={seoData.metaDescription} />
        <meta name="keywords" content={seoData.keywords} />
        <meta name="author" content={cleanRealstate?.name || seoData.siteName} />

        <meta
          name="robots"
          content="index, follow, max-image-preview:large, max-snippet:-1"
        />
        <meta
          name="googlebot"
          content="index, follow, max-image-preview:large"
        />

        <link rel="canonical" href={seoData.canonicalUrl} />
        <link rel="alternate" href={seoData.canonicalUrl} hrefLang="fa" />

        <meta property="og:locale" content="fa_IR" />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content={seoData.siteName} />
        <meta property="og:title" content={seoData.pageTitle} />
        <meta property="og:description" content={seoData.metaDescription} />
        <meta property="og:url" content={seoData.canonicalUrl} />
        <meta property="og:image" content={seoData.shareImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta
          property="og:image:alt"
          content={details.name || seoData.pageTitle}
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoData.pageTitle} />
        <meta name="twitter:description" content={seoData.metaDescription} />
        <meta name="twitter:image" content={seoData.shareImage} />

        {details.created_at && (
          <meta
            property="article:published_time"
            content={toIsoDate(details.created_at) || ""}
          />
        )}
        {details.updated_at && (
          <meta
            property="article:modified_time"
            content={toIsoDate(details.updated_at) || ""}
          />
        )}

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=5.0"
        />
        <meta name="format-detection" content="telephone=yes" />
        <meta name="theme-color" content="#7a97ff" />
      </Head>

      {/* JSON-LD rendered directly in initial SSR HTML */}
      <script
        id="jsonld-complex"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData.complexSchema),
        }}
      />
      <script
        id="jsonld-listing"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData.listingSchema),
        }}
      />
      <script
        id="jsonld-collection"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData.collectionSchema),
        }}
      />
      {structuredData.videoSchema && (
        <script
          id="jsonld-video"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData.videoSchema),
          }}
        />
      )}
      <script
        id="jsonld-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData.breadcrumbSchema),
        }}
      />
      {structuredData.agentSchema && (
        <script
          id="jsonld-agent"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData.agentSchema),
          }}
        />
      )}

      <div
        className={`${Styles["scroll-div"]} ${Styles["worker-single"]} worker-single-page`}
        style={{ margin: "10px 20px", minHeight: "100vh" }}
      >
        <Breadcrumb
          persianCategory={details.category_name}
          englishCategory={details.category_eng_name}
          englishCity={details.city_slug}
          currentPage={details.name}
        />

        <Box sx={{ flexGrow: 1 }}>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={12} md={5}>
              <div className={Styles["media-wrapper"]}>
                <WorkerMedia
                  details={details}
                  images={images}
                  videos={videos}
                  virtual_tours={virtual_tours}
                />
                <button
                  className={Styles["favorite-icon"]}
                  onClick={toggleFavorite}
                  aria-label={
                    isFavorite
                      ? "حذف از علاقه‌مندی‌ها"
                      : "افزودن به علاقه‌مندی‌ها"
                  }
                  style={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    background: "white",
                    border: "none",
                    borderRadius: "50%",
                    width: 40,
                    height: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    zIndex: 10,
                  }}
                >
                  {isFavorite ? (
                    <FavoriteIcon style={{ color: "#7a97ff" }} />
                  ) : (
                    <FavoriteBorderIcon style={{ color: "#666" }} />
                  )}
                </button>
              </div>

              <Box sx={{ display: { xs: "none", md: "block" }, mt: 3 }}>
                <h2
                  className={Styles["title"]}
                  style={{ fontSize: "18px", marginBottom: "12px" }}
                >
                  موقعیت روی نقشه
                </h2>
                <button
                  onClick={() => setMapModalOpen(true)}
                  style={{
                    cursor: "pointer",
                    width: "100%",
                    border: "none",
                    padding: 0,
                    background: "none",
                    position: "relative",
                    borderRadius: "8px",
                    overflow: "hidden",
                    border: "1px solid #e0e0e0",
                  }}
                  className="map-container"
                  aria-label="نمایش موقعیت روی نقشه"
                >
                  <LocationNoSsr details={details} />
                </button>
              </Box>

              {cleanRealstate.id && (
                <Box sx={{ display: { xs: "none", md: "block" }, mt: 3 }}>
                  <Link
                    href={`/realestates/${cleanRealstate.id}?slug=${cleanRealstate.slug}`}
                    passHref
                    legacyBehavior
                    prefetch={false}
                  >
                    <MemoizedWorkerRealstateCard realstate={cleanRealstate} />
                  </Link>
                </Box>
              )}
            </Grid>

            <Grid item xs={12} md={7}>
              <div className={Styles["worker-single-details"]}>
                <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                  {details.is_special && (
                    <span
                      style={{
                        backgroundColor: "#ff9800",
                        color: "#fff",
                        padding: "4px 12px",
                        borderRadius: "4px",
                        fontSize: "14px",
                        fontWeight: "bold",
                      }}
                    >
                      آگهی ویژه
                    </span>
                  )}
                  {details.is_urgent && (
                    <span
                      style={{
                        backgroundColor: "#fff3e0",
                        color: "#e65100",
                        padding: "4px 12px",
                        borderRadius: "4px",
                        fontSize: "14px",
                        fontWeight: "bold",
                      }}
                    >
                      آگهی فوری
                    </span>
                  )}
                </div>
                <ComplexDetails
                  isFavorite={isFavorite}
                  onFavoriteToggle={toggleFavorite}
                  details={details}
                  properties={properties}
                  realstate={cleanRealstate}
                />
              </div>

              <Box sx={{ display: { xs: "block", md: "none" }, mt: 3 }}>
                <h2
                  className={Styles["title"]}
                  style={{ fontSize: "18px", marginBottom: "12px" }}
                >
                  موقعیت روی نقشه
                </h2>
                <button
                  onClick={() => setMapModalOpen(true)}
                  style={{
                    cursor: "pointer",
                    width: "100%",
                    border: "none",
                    padding: 0,
                    background: "none",
                    position: "relative",
                    borderRadius: "8px",
                    overflow: "hidden",
                    border: "1px solid #e0e0e0",
                  }}
                  className="map-container"
                  aria-label="نمایش موقعیت روی نقشه"
                >
                  <LocationNoSsr details={details} />
                </button>
              </Box>

              {cleanRealstate.id && (
                <Box sx={{ display: { xs: "block", md: "none" }, mt: 3 }}>
                  <Link
                    href={`/realestates/${cleanRealstate.id}?slug=${cleanRealstate.slug}`}
                    passHref
                    legacyBehavior
                    prefetch={false}
                  >
                    <MemoizedWorkerRealstateCard realstate={cleanRealstate} />
                  </Link>
                </Box>
              )}
            </Grid>
          </Grid>
        </Box>

        {(cleanRealstate?.phone || details.cellphone) && (
          <Box
            sx={{
              display: { xs: "block", md: "none" },
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              padding: "16px 20px",
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 -2px 20px rgba(0,0,0,0.1)",
              zIndex: 10001,
              transform: "translateZ(0)",
            }}
            className="sticky-call-button"
          >
            <div
              onClick={(e) => {
                e.preventDefault();
                handlePropertyCall();
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "14px 16px",
                background:
                  "linear-gradient(135deg, #7a97ff 0%, #d84343 100%)",
                color: "#fff",
                border: "none",
                borderRadius: "12px",
                textDecoration: "none",
                fontWeight: "700",
                fontSize: "18px",
                cursor: "pointer",
                transition: "all 0.2s",
                width: "100%",
                boxShadow: "0 4px 12px rgba(15, 180, 187, 0.3)",
                WebkitTapHighlightColor: "transparent",
              }}
              aria-label={`تماس با ${cleanRealstate?.name || details.name}`}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#7a97ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flex: "0 0 36px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                }}
              >
                <CallIcon style={{ fontSize: "20px", color: "#fff" }} />
              </div>
              <span style={{ lineHeight: 1 }}>
                تماس: {cleanRealstate?.phone || details.cellphone}
              </span>
            </div>
          </Box>
        )}

        <Dialog
          open={mapModalOpen}
          onClose={() => setMapModalOpen(false)}
          maxWidth="lg"
          fullWidth
          sx={{
            "& .MuiDialog-paper": {
              height: "90vh",
              maxHeight: "90vh",
              margin: { xs: "10px", sm: "20px" },
            },
          }}
          aria-labelledby="map-dialog-title"
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px 16px",
              backgroundColor: "#f5f5f5",
              borderBottom: "1px solid #ddd",
            }}
          >
            <IconButton
              onClick={openDirections}
              title="مسیریابی در Google Maps"
              aria-label="مسیریابی در Google Maps"
              sx={{ color: "#7a97ff" }}
            >
              <DirectionsIcon />
            </IconButton>
            <IconButton
              onClick={() => setMapModalOpen(false)}
              aria-label="بستن نقشه"
              sx={{ color: "#666" }}
            >
              <CloseIcon />
            </IconButton>
          </div>
          <DialogContent sx={{ padding: 0, height: "calc(100% - 64px)" }}>
            <LocationNoSsr details={details} mapHeight="100%" />
          </DialogContent>
        </Dialog>

        <div style={{ marginTop: "40px", marginBottom: "20px" }}>
          <h2
            className={Styles["title"]}
            style={{ fontSize: "22px", marginBottom: "20px" }}
          >
            ملک های موجود در {details.name}
          </h2>
          <Grid
            container
            spacing={{ xs: 2, md: 3 }}
            sx={{ marginTop: "10px" }}
          >
            {renderRelatedWorkers()}
          </Grid>
        </div>
      </div>

      {isNavigating && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99999,
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            style={{
              width: 70,
              height: 70,
              borderRadius: "50%",
              background:
                "linear-gradient(90deg, #7a97ff 25%, #d84343 50%, #7a97ff 75%)",
              backgroundSize: "200% 100%",
              animation: "spin 1s infinite linear",
              boxShadow: "0 4px 20px rgba(15, 180, 187, 0.3)",
            }}
          />
        </div>
      )}

      <style jsx global>{`
        @keyframes shine {
          0% {
            background-position: -200px 0;
          }
          100% {
            background-position: calc(200px + 100%) 0;
          }
        }
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        .worker-single-page .swiper {
          padding: 0 !important;
        }
        .map-container {
          transition: transform 0.2s;
        }
        .map-container:hover {
          transform: scale(1.02);
        }
        .map-container:focus-visible {
          outline: 2px solid #7a97ff;
          outline-offset: 2px;
        }
        .favorite-icon {
          transition: transform 0.2s;
        }
        .favorite-icon:hover {
          transform: scale(1.1);
        }
        .favorite-icon:active {
          transform: scale(0.95);
        }
        @media (max-width: 600px) {
          .worker-single-page {
            margin: 0 10px !important;
          }
        }
      `}</style>
    </>
  );
};

WorkerSingle.propTypes = {
  details: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string,
    category_name: PropTypes.string,
    region: PropTypes.string,
    city: PropTypes.string,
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
    seo_title: PropTypes.string,
    seo_description: PropTypes.string,
    seo_keywords: PropTypes.string,
    price_range: PropTypes.string,
    lat: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    long: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  }).isRequired,
  images: PropTypes.array,
  videos: PropTypes.array,
  virtual_tours: PropTypes.array,
  properties: PropTypes.array,
  realstate: PropTypes.object,
  relateds: PropTypes.array,
};

export async function getServerSideProps(context) {
  const { params, res } = context;
  const id = params.id;

  res.setHeader(
    "Cache-Control",
    "public, s-maxage=300, stale-while-revalidate=600"
  );
  res.setHeader("X-Robots-Tag", "index, follow");
  res.setHeader("X-Content-Type-Options", "nosniff");

  try {
    const response = await axios.get(
      `https://api.boomlex.ir/api/complexes/${id}`,
      {
        timeout: 15000,
        headers: { Accept: "application/json" },
      }
    );

    const data = response.data;

    if (!data?.details?.id || !data?.details?.name) {
      return { notFound: true };
    }

    return {
      props: {
        details: data.details || {},
        images: data.images || [],
        videos: data.videos || [],
        virtual_tours: data.virtual_tours || [],
        properties: data.properties || [],
        realstate: data.realstate || {},
        relateds: data.relateds || [],
      },
    };
  } catch (error) {
    console.error("Error fetching worker data:", error?.message || error);
    return { notFound: true };
  }
}

export default React.memo(WorkerSingle);