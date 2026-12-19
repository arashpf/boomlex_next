import React, { useMemo } from "react";
import PropTypes from "prop-types";
import Head from "next/head";
import Link from "next/link";
import Script from "next/script";
import axios from "axios";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import HomeIcon from "@mui/icons-material/Home";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { getPersianCityName } from "../../../components/util/cityNames";

import NeighborhoodCard from "../../../components/cards/neighborhood/NeighborhoodCard";

const CityNeighborhoodHub = ({ city, neighborhoods, error }) => {
  const persianCity = useMemo(() => getPersianCityName(city), [city]);

  const seoData = useMemo(() => {
    const pageTitle = `محله‌های ${persianCity} | معرفی و راهنمای مناطق شهری | بوملکس`;
    const metaDescription = `لیست کامل محله‌ها و مناطق مسکونی شهر ${persianCity}. جهت بررسی وضعیت دسترسی، خرید، فروش، رهن و اجاره مسکن در محله‌های مختلف ${persianCity} وارد بوملکس شوید.`;
    const keywords = `محله‌های ${persianCity}, مناطق ${persianCity}, خرید خانه در ${persianCity}, اجاره خانه در ${persianCity}, املاک ${persianCity}, بوملکس`;
    const canonicalUrl = `https://boomlex.ir/neighborhoods/${city}`;
    const shareImage = "https://api.boomlex.ir/logo/og-default.jpg";
    const siteName = "بوملکس";
    return { pageTitle, metaDescription, keywords, canonicalUrl, shareImage, siteName };
  }, [city, persianCity]);

  const structuredData = useMemo(() => {
    const breadcrumbId = `${seoData.canonicalUrl}#breadcrumb`;
    const itemListId = `${seoData.canonicalUrl}#itemlist`;
    const collectionPageId = `${seoData.canonicalUrl}#page`;

    const breadcrumbSchema = {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: "https://boomlex.ir" },
        {
          "@type": "ListItem",
          position: 2,
          name: `محله‌های ${persianCity}`,
          item: seoData.canonicalUrl,
        },
      ],
    };

    const itemListSchema = {
      "@type": "ItemList",
      "@id": itemListId,
      name: `محله‌های ${persianCity}`,
      url: seoData.canonicalUrl,
      numberOfItems: neighborhoods.length,
      itemListElement: neighborhoods.map((item, index) => {
        const slug = item.eng_name || item.slug || item.id;
        return {
          "@type": "ListItem",
          position: index + 1,
          url: `https://boomlex.ir/neighborhoods/${city}/${slug}`,
          name: item.name || item.title,
        };
      }),
    };

    const collectionPageSchema = {
      "@type": "CollectionPage",
      "@id": collectionPageId,
      url: seoData.canonicalUrl,
      name: seoData.pageTitle,
      description: seoData.metaDescription,
      inLanguage: "fa-IR",
      isPartOf: { "@id": "https://boomlex.ir/#website" },
      breadcrumb: { "@id": breadcrumbId },
      mainEntity: { "@id": itemListId },
    };

    return {
      "@context": "https://schema.org",
      "@graph": [collectionPageSchema, breadcrumbSchema, itemListSchema],
    };
  }, [neighborhoods, city, persianCity, seoData]);

  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
        <meta httpEquiv="Content-Language" content="fa" />
        <meta name="language" content="fa" />

        <title>{seoData.pageTitle}</title>
        <meta name="description" content={seoData.metaDescription} />
        <meta name="keywords" content={seoData.keywords} />
        <meta name="author" content={seoData.siteName} />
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
        <meta property="og:image:alt" content={`محله‌های ${persianCity}`} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoData.pageTitle} />
        <meta name="twitter:description" content={seoData.metaDescription} />
        <meta name="twitter:image" content={seoData.shareImage} />

        <meta name="theme-color" content="#7a97ff" />
        <meta name="format-detection" content="telephone=yes" />
      </Head>

      <Script
        id="jsonld-city-hub"
        type="application/ld+json"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div style={{ direction: "rtl", margin: "20px", minHeight: "100vh" }}>
        <Box sx={{ mb: 3 }}>
          <Breadcrumbs aria-label="breadcrumb" separator="›">
            <Link href="/" passHref legacyBehavior>
              <Box
                component="a"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  color: "#666",
                  textDecoration: "none",
                  fontSize: "14px",
                }}
              >
                <HomeIcon sx={{ fontSize: "16px", ml: 0.5 }} />
                خانه
              </Box>
            </Link>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                color: "#7a97ff",
                fontWeight: "700",
                fontSize: "14px",
              }}
            >
              <LocationOnIcon sx={{ fontSize: "16px", ml: 0.5 }} />
              محله‌های {persianCity}
            </Box>
          </Breadcrumbs>
        </Box>

        <Box sx={{ textAlign: "center", my: 4 }}>
          <Box
            component="h1"
            sx={{
              fontSize: { xs: "22px", md: "28px" },
              fontWeight: 800,
              color: "#222",
              mb: 1,
            }}
          >
            محله‌های {persianCity}
          </Box>
          <Box
            component="p"
            sx={{
              color: "#666",
              fontSize: "14px",
              maxWidth: "700px",
              mx: "auto",
              lineHeight: 1.9,
            }}
          >
            لیست محله‌ها و مناطق مسکونی شهر {persianCity}. با کلیک روی هر محله،
            می‌توانید به اطلاعات و آگهی‌های خرید، فروش، رهن و اجاره ملک در آن
            منطقه دسترسی پیدا کنید. در بوملکس، تمامی محله‌های {persianCity} به
            همراه میانگین قیمت، مشاورین فعال و فایل‌های ملکی به‌روز نمایش داده
            می‌شوند.
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1, py: 2 }}>
          {error ? (
            <Box
              sx={{
                textAlign: "center",
                py: 6,
                px: 2,
                color: "#666",
                background: "#f9f9f9",
                borderRadius: "12px",
              }}
            >
              <p style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                در حال حاضر امکان نمایش لیست محله‌ها وجود ندارد.
              </p>
              <p style={{ fontSize: 14, lineHeight: 1.9 }}>
                لطفاً چند لحظه دیگر دوباره تلاش کنید. همچنان می‌توانید از طریق
                منوی سایت به جستجوی ملک در {persianCity} بپردازید.
              </p>
            </Box>
          ) : neighborhoods.length === 0 ? (
            <Box
              sx={{
                textAlign: "center",
                py: 6,
                px: 2,
                color: "#666",
                background: "#f9f9f9",
                borderRadius: "12px",
              }}
            >
              <p style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                هنوز محله‌ای برای شهر {persianCity} ثبت نشده است.
              </p>
              <p style={{ fontSize: 14, lineHeight: 1.9 }}>
                به‌زودی محله‌های این شهر اضافه خواهند شد.
              </p>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {neighborhoods.map((item) => {
                const slug = item.eng_name || item.slug || item.id;
                const detailUrl = `/neighborhoods/${city}/${slug}`;

                return (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={slug}>
                    <NeighborhoodCard neighborhood={item} href={detailUrl} />
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>
      </div>
    </>
  );
};

CityNeighborhoodHub.propTypes = {
  city: PropTypes.string.isRequired,
  neighborhoods: PropTypes.array.isRequired,
  error: PropTypes.bool.isRequired,
};

export async function getServerSideProps(context) {
  const { params, res } = context;
  const { city } = params;

  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.setHeader("X-Robots-Tag", "index, follow");
  res.setHeader("X-Content-Type-Options", "nosniff");

  try {
    const baseRes = await axios.get(
      `https://api.boomlex.ir/api/base?city=${encodeURIComponent(city)}`,
      {
        timeout: 10000,
        headers: { Accept: "application/json" },
      }
    );

    const baseData = baseRes.data;

    return {
      props: {
        city,
        neighborhoods: baseData?.the_neighborhoods || [],
        error: false,
      },
    };
  } catch (error) {
    console.error("Error fetching city config data for hub:", error?.message || error);
    return {
      props: {
        city,
        neighborhoods: [],
        error: true,
      },
    };
  }
}

export default React.memo(CityNeighborhoodHub);