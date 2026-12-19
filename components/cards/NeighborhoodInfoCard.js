// components/cards/NeighborhoodInfoCard.js
import React, { useState } from "react";
import { styled } from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import Link from "next/link";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const CardWrapper = styled(Paper)(({ theme }) => ({
  padding: "20px",
  borderRadius: 16,
  border: "1px solid #e6e9f0",
  backgroundColor: "#ffffff",
  direction: "rtl",
  marginTop: 0, // چسبیدن به کامپوننت بالا
  marginBottom: "24px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
}));

const DescriptionWrapper = styled("div")(({ isExpanded }) => ({
  position: "relative",
  // اگر باز نشده باشد، حداکثر ۵ خط نمایش داده می‌شود
  ...(isExpanded
    ? {}
    : {
        display: "-webkit-box",
        WebkitLineClamp: 5,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      }),
}));

// لایه محوشدگی (Fade) که در حالت بسته روی خط آخر می‌افتد
const FadeOverlay = styled("div")({
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  height: "40px",
  background: "linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.95) 80%, #ffffff)",
  pointerEvents: "none",
});

const NeighborhoodInfoCard = ({ 
  neighborhoodName, 
  description, 
  neighborhoodSlug, 
  citySlug 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!description) return null;

  const neighborhoodLink = citySlug && neighborhoodSlug 
    ? `/neighborhoods/${citySlug}/${neighborhoodSlug}` 
    : null;

  // بررسی طول متن برای نمایش دکمه (اگر طولانی باشد)
  // معمولاً ۵ خط حدود ۳۰۰-۳۵۰ کاراکتر است
  const isLongDescription = description.length > 300;

  return (
    <CardWrapper elevation={0}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <div
          style={{
            width: 42, height: 42, borderRadius: 12, background: "#eef2ff",
            display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 42px",
          }}
        >
          <LocationOnIcon style={{ color: "#7a97ff", fontSize: 24 }} />
        </div>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#1f2937" }}>
          درباره محله {neighborhoodName}
        </h3>
      </div>
      
      <DescriptionWrapper isExpanded={isExpanded}>
        <p style={{ margin: 0, fontSize: 14, color: "#4b5563", lineHeight: 1.9, textAlign: "justify" }}>
          {description}
        </p>
        {!isExpanded && isLongDescription && <FadeOverlay />}
      </DescriptionWrapper>

      {/* دکمه نمایش کامل / کمتر */}
      {isLongDescription && (
        <div style={{ textAlign: "center", marginTop: 12 }}>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              background: "transparent",
              border: "none",
              color: "#7a97ff",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              padding: "4px 12px",
              borderRadius: 8,
              transition: "background 0.2s"
            }}
          >
            {isExpanded ? "نمایش کمتر" : "نمایش کامل توضیحات"}
          </button>
        </div>
      )}

      {neighborhoodLink && (
        <Link href={neighborhoodLink} legacyBehavior>
          <a
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              marginTop: 16,
              fontSize: 14,
              fontWeight: 700,
              color: "#7a97ff",
              textDecoration: "none",
              transition: "opacity 0.2s"
            }}
          >
            مشاهده پروفایل کامل محله
            <ArrowBackIcon style={{ fontSize: 18 }} />
          </a>
        </Link>
      )}
    </CardWrapper>
  );
};

export default React.memo(NeighborhoodInfoCard);