// components/cards/NeighborhoodInfoCard.js
import React from "react";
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
  marginTop: "24px",
  marginBottom: "24px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
}));

const NeighborhoodInfoCard = ({ 
  neighborhoodName, 
  description, 
  neighborhoodSlug, 
  citySlug 
}) => {
  if (!description) return null;

  // ساخت لینک به صفحه محله
  const neighborhoodLink = citySlug && neighborhoodSlug 
    ? `/neighborhoods/${citySlug}/${neighborhoodSlug}` 
    : null;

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
      
      <p style={{ margin: 0, fontSize: 14, color: "#4b5563", lineHeight: 1.9, textAlign: "justify" }}>
        {description}
      </p>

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