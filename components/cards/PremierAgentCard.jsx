"use client";
import React from "react";
import { Box, Typography, Button, Avatar } from "@mui/material";
import CallIcon from "@mui/icons-material/Call";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";

// Format: 09382740488 → 0938 274 0488
function formatPhone(phone) {
  if (!phone) return "";
  const p = String(phone).replace(/\D/g, "");
  if (p.length !== 11) return p;
  return p.slice(0, 4) + " " + p.slice(4, 7) + " " + p.slice(7);
}

export default function PremierAgentCard({
  premierAgent,
  listingId,
  onCall,
}) {
  if (!premierAgent || !premierAgent.phone) return null;

  const { name, title, avatar, phone } = premierAgent;

  return (
    <Box
      dir="rtl"
      sx={{
        position: "relative",
        mb: 3,
        p: 2,
        borderRadius: "16px",
        overflow: "hidden",
        background: "linear-gradient(135deg, #FFFDF5 0%, #FDF3D0 50%, #F5DEB3 100%)",
        border: "1px solid #D4AF37",
        boxShadow: "0 8px 24px rgba(212, 175, 55, 0.15)",
      }}
    >
      {/* هاله نوری ملایم در پس‌زمینه */}
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          top: -40,
          right: -40,
          width: 140,
          height: 140,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* هدر: بج و دکمه تماس در یک ردیف */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, position: "relative", zIndex: 1 }}>
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            px: 1.5,
            py: 0.5,
            borderRadius: "999px",
            background: "linear-gradient(135deg, #B8860B 0%, #8B6508 100%)",
            color: "#fff",
            fontSize: 12,
            fontWeight: 700,
            fontFamily: "iransans, Arial, sans-serif",
            boxShadow: "0 2px 8px rgba(139, 101, 8, 0.3)",
          }}
        >
          <WorkspacePremiumIcon sx={{ fontSize: 16 }} />
          مشاور ویژه
        </Box>

        <Button
          onClick={() => onCall?.(phone)} // ← فقط شماره را پاس می‌دهیم
          variant="contained"
          sx={{
            py: 1,
            px: 3, 
            borderRadius: "10px",
            fontFamily: "iransans, Arial, sans-serif",
            fontWeight: 700,
            fontSize: 16,
            color: "#fff",
            background: "linear-gradient(135deg, #A67C00 0%, #6B4B00 100%)",
            boxShadow: "0 4px 12px rgba(107, 75, 0, 0.3)",
            "&:hover": {
              background: "linear-gradient(135deg, #8C6800 0%, #4A3400 100%)",
            },
            "& .MuiButton-startIcon": {
              marginLeft: "8px", // فاصله بیشتر بین آیکون و متن در حالت RTL
              marginRight: 0,
            }
          }}
        >
          {/* marginLeft: 2 حذف شد تا دکمه متقارن بماند */}
          <CallIcon sx={{ fontSize: 20, marginLeft:2 }} />
          تماس
        </Button>
      </Box>

      {/* بخش پروفایل: عکس در راست، متن‌ها در چپ */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, position: "relative", zIndex: 1 }}>
        
        {/* آواتار مربعی بزرگ */}
        <Avatar
          variant="rounded"
          src={avatar || undefined}
          alt={name || "مشاور ویژه"}
          sx={{
            width: 80,
            height: 80,
            borderRadius: "12px",
            border: "2px solid #B8860B",
            boxShadow: "0 4px 12px rgba(139, 101, 8, 0.25)",
            bgcolor: "#fff",
            fontWeight: 700,
            fontSize: 28,
            color: "#8B6508",
          }}
        >
          {name ? name.trim().charAt(0) : "?"}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0, textAlign: "right" }}>
          <Typography
            sx={{
              fontFamily: "iransans, Arial, sans-serif",
              fontWeight: 800,
              fontSize: 17,
              color: "#5C4400",
              lineHeight: 1.3,
            }}
            noWrap
          >
            {name || "مشاور ویژه"}
          </Typography>

          {title && (
            <Typography
              sx={{
                fontFamily: "iransans, Arial, sans-serif",
                fontSize: 12,
                color: "#7A5C00",
                lineHeight: 1.5,
                mt: 0.5,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {title}
            </Typography>
          )}

          {/* <Typography
            sx={{
              mt: 1,
              fontFamily: "monospace, iransans",
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: "1px",
              direction: "ltr",
              color: "#8B6508",
              display: "inline-block",
            }}
          >
            {formatPhone(phone)}
          </Typography> */}
        </Box>
      </Box>
    </Box>
  );
}