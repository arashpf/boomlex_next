"use client";
import React from "react";
import {
  Drawer,
  Box,
  Typography,
  Button,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CallIcon from "@mui/icons-material/Call";
import SmsIcon from "@mui/icons-material/Sms";
import axios from "axios";
import { trackEvent } from "../lib/track";
import PremierAgentCard from "../cards/PremierAgentCard";

const DrawerSX = {
  "& .MuiDrawer-paper": {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    p: 0,
    background: "#fff",
    boxShadow: "0 -8px 40px rgba(0,0,0,0.18)",
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
};

function Grabber() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", pt: 1, pb: 1 }}>
      <Box sx={{ width: 44, height: 5, borderRadius: 3, bgcolor: "#ddd" }} />
    </Box>
  );
}

// Format: 09358457933 → 0935 845 7933
function formatPhone(phone) {
  if (!phone) return "";
  const p = String(phone).replace(/\D/g, "");
  if (p.length !== 11) return p;
  return p.slice(0, 4) + " " + p.slice(4, 7) + " " + p.slice(7);
}

export default function ContactDrawer({
  open,
  onClose,
  details,
  realstate,
  premierAgent,
  onCallTracked,
}) {
  const ownerPhone = details?.cellphone || details?.phone || "";
  const activePhone = realstate?.phone || ownerPhone;

  const handleCall = async (phone, source = "contact-drawer") => {
    if (!phone) return;

    trackEvent("contact_call_click", {
      listing_id: details?.id ?? null,
      phone: phone,
      source,
      ...(source === "premier" && premierAgent?.user_id
        ? {
            premier_agent_user_id: premierAgent.user_id,
            placement_id: premierAgent.placement_id,
          }
        : {}),
    });

    try {
      await axios.post("https://api.boomlex.ir/api/track/worker-call", {
        worker_id: details?.id,
      });
    } catch (err) {
      /* silent */
    }
    onCallTracked?.();
    window.location.href = `tel:${phone}`;
  };

  const handlePremierCall = (phone) => {
    if (!phone) return;

    trackEvent("premier_call_click", {
      listing_id: details?.id ?? null,
      phone: phone,
      source: "premier_agent_card",
      premier_agent_user_id: premierAgent?.user_id ?? null,
      placement_id: premierAgent?.placement_id ?? null,
    });

    window.location.href = `tel:${phone}`;
  };

  const handleSms = (phone, source = "contact-drawer") => {
    if (!phone) return;

    trackEvent("contact_sms_click", {
      listing_id: details?.id ?? null,
      phone: phone,
      source,
      ...(source === "premier" && premierAgent?.user_id
        ? {
            premier_agent_user_id: premierAgent.user_id,
            placement_id: premierAgent.placement_id,
          }
        : {}),
    });

    setTimeout(() => {
      window.location.href = `sms:${phone}`;
    }, 500);
  };

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      sx={DrawerSX}
      slotProps={{
        backdrop: { sx: { backdropFilter: "blur(2px)" } },
      }}
    >
      {/* Fixed top area */}
      <Box sx={{ flexShrink: 0, px: 2 }}>
        <Grabber />
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <IconButton size="small" onClick={onClose} aria-label="بستن">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <Typography
          sx={{
            textAlign: "center",
            fontFamily: "iransans, Arial, sans-serif",
            fontWeight: 700,
            fontSize: 18,
            mb: 1.5,
            color: "#222",
          }}
        >
          اطلاعات تماس
        </Typography>
      </Box>

      {/* Scrollable content area */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          px: 2,
          pb: 3,
          WebkitOverflowScrolling: "touch",
        }}
      >
        {/* ─── Premier Agent (goldish card) ─── */}
        <Box sx={{ mb: 2 }}>
          <PremierAgentCard
            premierAgent={premierAgent}
            listingId={details?.id}
            onCall={handlePremierCall}
          />
        </Box>

        {/* ─── Primary phone number ─── */}
        {activePhone && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 1.5,
              p: 2,
              mb: 2,
              border: "1px solid #eee",
              borderRadius: "14px",
              backgroundColor: "#fafafa",
            }}
          >
            <Typography
              sx={{
                fontFamily: "iransans, Arial, sans-serif",
                fontSize: 13,
                color: "#888",
              }}
            >
              شماره تماس
            </Typography>

            <Typography
              sx={{
                fontFamily: "monospace, iransans",
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: "2px",
                direction: "ltr",
                color: "#222",
              }}
            >
              {formatPhone(activePhone)}
            </Typography>

            {/* Trust note */}
            <Typography
              sx={{
                fontFamily: "iransans, Arial, sans-serif",
                fontSize: 12.5,
                lineHeight: 1.9,
                color: "#888",
                textAlign: "center",
                px: 1,
              }}
            >
              برای اطمینان بیشتر، لطفاً هنگام تماس بفرمایید از بوملکس تماس می‌گیرید.
            </Typography>

            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                width: "100%",
                mt: 1,
              }}
            >
              <Button
                onClick={() => handleCall(activePhone)}
                startIcon={<CallIcon />}
                fullWidth
                variant="contained"
                sx={{
                  py: 1.4,
                  borderRadius: "12px",
                  backgroundColor: "#7a97ff",
                  fontFamily: "iransans, Arial, sans-serif",
                  fontWeight: 700,
                  fontSize: 15,
                  "&:hover": { backgroundColor: "#5a7eff" },
                }}
              >
                تماس
              </Button>
              <Button
                onClick={() => handleSms(activePhone)}
                startIcon={<SmsIcon />}
                fullWidth
                variant="outlined"
                sx={{
                  py: 1.4,
                  borderRadius: "12px",
                  borderColor: "#7a97ff",
                  color: "#7a97ff",
                  fontFamily: "iransans, Arial, sans-serif",
                  fontWeight: 700,
                  fontSize: 15,
                  "&:hover": {
                    backgroundColor: "#eef2ff",
                    borderColor: "#5a7eff",
                  },
                }}
              >
                پیامک
              </Button>
            </Box>
          </Box>
        )}

        {/* ─── Fallback if nothing to show ─── */}
        {!activePhone && (
          <Typography
            sx={{
              textAlign: "center",
              p: 3,
              color: "#888",
              fontFamily: "iransans, Arial, sans-serif",
            }}
          >
            اطلاعات تماس در دسترس نیست
          </Typography>
        )}
      </Box>
    </Drawer>
  );
}