import * as React from "react";
import { styled } from "@mui/material/styles";
import Avatar from "@mui/material/Avatar";
import IconButton from "@mui/material/IconButton";
import Styles from "../../styles/WorkerRealstate.module.css";
import Link from "next/link";
import Stars from "../../others/Stars";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CallIcon from "@mui/icons-material/Call";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";

import ContactDrawer from "../../workers/ContactDrawer";
import useAuthGate from "../../../hooks/useAuthGate";

const ExpandMore = styled((props) => {
  const { expand, ...other } = props;
  return <IconButton {...other} />;
})(({ theme, expand }) => ({
  transform: !expand ? "rotate(0deg)" : "rotate(180deg)",
  marginLeft: "auto",
  transition: theme.transitions.create("transform", {
    duration: theme.transitions.duration.shortest,
  }),
}));

// ─── Phone helpers (module scope) ───
function maskPhone(phone) {
  if (!phone) return "";
  const p = String(phone).replace(/\D/g, "");
  if (p.length < 7) return p;
  return `${p.slice(0, 4)} ××× ${p.slice(-3)}`;
}

export default function WorkerRealstateCard(props) {
  const realstate = props.realstate;
  const slug = props.slug;

  const { requireAuth } = useAuthGate();
  const [contactOpen, setContactOpen] = React.useState(false);
  const [previewOpen, setPreviewOpen] = React.useState(false);

  // Note: ContactDrawer expects a `details`-shaped object to read `details.cellphone`.
  // Realstate objects have `phone`, so we shim a minimal details object.
  const drawerDetails = {
    id: realstate?.id,
    name: realstate?.name,
    cellphone: realstate?.phone,
    phone: realstate?.phone,
  };

  const openContactDrawer = () => setContactOpen(true);

  const handleCallClick = () => {
    requireAuth(
      () => openContactDrawer(),
      "برای مشاهده شماره تماس وارد شوید"
    );
  };

  // Kept for backward compat — called from the drawer's onCallTracked.
  const handleCallTracked = async () => {
    try {
      await axios.post("https://api.boomlex.ir/api/track/agent-call", {
        agent_id: realstate?.id,
      });
    } catch (error) {
      console.error("Call tracking failed:", error);
    }
  };

  return (
    <div
      className={Styles["worker-realstate-card-wrapper"]}
      style={{
        background: "#fff",
        borderRadius: "12px",
        padding: "0",
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        overflow: "hidden",
        direction: "rtl",
        textAlign: "right",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px",
          borderBottom: "1px solid #f0f0f0",
        }}
      >
        <div
          style={{
            fontSize: "14px",
            color: "#888",
            fontWeight: "500",
            marginBottom: "8px",
          }}
        >
          لیست شده توسط
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            direction: "rtl",
          }}
        >
          {/* Avatar Container with Click-to-enlarge */}
          <div
            onClick={() => {
              if (realstate?.profile_url) {
                setPreviewOpen(true);
              }
            }}
            title={realstate?.profile_url ? "کلیک برای مشاهده عکس بزرگ‌تر" : ""}
            style={{
              position: "relative",
              width: 50,
              height: 50,
              cursor: realstate?.profile_url ? "pointer" : "default",
            }}
          >
            <Avatar
              alt={realstate?.name + " " + realstate?.family}
              src={realstate?.profile_url}
              sx={{
                width: 50,
                height: 50,
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
                "&:hover": realstate?.profile_url
                  ? {
                      transform: "scale(1.08)",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                    }
                  : {},
              }}
            />

            {realstate && realstate.is_verified && (
              <CheckCircleIcon
                style={{
                  color: "#1E88E5",
                  position: "absolute",
                  bottom: -4,
                  left: -4,
                  background: "#fff",
                  borderRadius: "50%",
                  fontSize: 18,
                  boxSizing: "content-box",
                  padding: 2,
                  zIndex: 2,
                }}
              />
            )}
          </div>

          <div>
            <div
              style={{
                fontSize: "16px",
                fontWeight: "700",
                color: "#222",
              }}
            >
              {realstate?.name} {realstate?.family}
            </div>

            <div style={{ marginTop: 4 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  direction: "ltr",
                }}
              >
                <Stars amount={Math.round(realstate?.stars || 0)} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          direction: "rtl",
          padding: "16px",
          flexWrap: "nowrap",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* Agent Page Link */}
        <Link
          href={`/realestates/${realstate?.id}?slug=${realstate?.slug || ""}`}
          style={{
            flex: 1,
            padding: "12px 8px",
            background: "#0066cc",
            border: "1px solid #0066cc",
            borderRadius: "8px",
            fontWeight: "600",
            color: "#fff",
            fontSize: "14px",
            textAlign: "center",
            textDecoration: "none",
            cursor: "pointer",
            transition: "all 0.15s",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#005bb5";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#0066cc";
          }}
        >
          مشاهده صفحه مشاور
        </Link>
      </div>

      {/* Image Preview Modal (Lightbox) */}
      {previewOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999999,
            backgroundColor: "rgba(0, 0, 0, 0.75)",
            backdropFilter: "blur(4px)",
            padding: "20px",
            boxSizing: "border-box",
          }}
          onClick={() => setPreviewOpen(false)}
        >
          <div
            style={{
              position: "relative",
              maxWidth: "90vw",
              maxHeight: "85vh",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              aria-label="بستن"
              style={{
                position: "absolute",
                top: -45,
                right: 0,
                background: "rgba(255, 255, 255, 0.2)",
                border: "none",
                borderRadius: "50%",
                width: 36,
                height: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                cursor: "pointer",
                transition: "background 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)";
              }}
            >
              <CloseIcon style={{ fontSize: 22 }} />
            </button>

            {/* Enlarged Image */}
            <img
              src={realstate?.profile_url}
              alt={`${realstate?.name || ""} ${realstate?.family || ""}`}
              style={{
                maxWidth: "100%",
                maxHeight: "80vh",
                borderRadius: "16px",
                objectFit: "contain",
                boxShadow: "0 10px 40px rgba(0, 0, 0, 0.5)",
                background: "#fff",
              }}
            />

            {/* Agent Name Tag */}
            <div
              style={{
                marginTop: "12px",
                color: "#fff",
                fontSize: "15px",
                fontWeight: "600",
                textAlign: "center",
                textShadow: "0 1px 4px rgba(0,0,0,0.6)",
              }}
            >
              {realstate?.name} {realstate?.family}
            </div>
          </div>
        </div>
      )}

      {/* Contact drawer (reveals full number + call/SMS) */}
      {contactOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99999,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactOpen(false);
          }}
        >
          <div
            style={{
              width: "90%",
              maxWidth: "400px",
              background: "#fff",
              borderRadius: "16px",
              overflow: "hidden",
              position: "relative",
              boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
            }}
          >
            <ContactDrawer
              open={contactOpen}
              onClose={() => setContactOpen(false)}
              details={drawerDetails}
              realstate={realstate}
              onCallTracked={handleCallTracked}
            />
          </div>
        </div>
      )}
    </div>
  );
}
