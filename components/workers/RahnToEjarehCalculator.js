import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { styled } from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import Slider from "@mui/material/Slider";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import Tooltip from "@mui/material/Tooltip";
import { trackEvent } from "../../lib/track";

const CardWrapper = styled(Paper)(({ theme }) => ({
  padding: "24px",
  borderRadius: 16,
  border: "1px solid #e6e9f0",
  backgroundColor: "#ffffff",
  direction: "rtl",
  marginTop: 0,
  marginBottom: "24px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
}));

const formatNumber = (num) => {
  return Math.round(Number(num)).toLocaleString("fa-IR");
};

const formatReadable = (num) => {
  if (num >= 1000000000) {
    return `${(num / 1000000000).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} میلیارد`;
  }
  if (num >= 1000000) {
    return `${(num / 1000000).toLocaleString("fa-IR", { maximumFractionDigits: 0 })} میلیون`;
  }
  return formatNumber(num);
};

const RahnToEjarehCalculator = ({ propertyPrice, listingId }) => {
  const minRahn = propertyPrice * 0.10;
  const maxRahn = propertyPrice * 0.12;
  const baseRahn = (minRahn + maxRahn) / 2;

  const MIN_DEPOSIT_RATIO = 12; 
  const CONVERSION_RATE = 3000000 / 100000000;
  const dangerZoneThreshold = (baseRahn * CONVERSION_RATE * MIN_DEPOSIT_RATIO) / (1 + CONVERSION_RATE * MIN_DEPOSIT_RATIO);

  const [currentRahn, setCurrentRahn] = useState(baseRahn);
  
  const debounceTimerRef = useRef(null);
  const lastTrackedValueRef = useRef(baseRahn);

  // 👇 ریست کردن اسلایدر و مقدار لاگ‌گیری هر بار که ملک تغییر کند یا کامپوننت مجدداً بارگذاری شود
  useEffect(() => {
    setCurrentRahn(baseRahn);
    lastTrackedValueRef.current = baseRahn;
    
    // پاک کردن تایمر قبلی در صورت وجود
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
  }, [listingId, baseRahn]);

  const triggerTrackEvent = useCallback((value) => {
    if (value === lastTrackedValueRef.current) return;

    const converted = baseRahn - value;
    const rent = (converted / 100000000) * 3000000;
    
    trackEvent(
      "rahntoejareh_interaction",
      {
        listing_id: listingId,
        property_price: propertyPrice,
        base_rahn: baseRahn,
        selected_rahn: value,
        selected_rent: rent,
        converted_amount: converted,
        is_below_danger_zone: value < dangerZoneThreshold,
        time_spent: 10
      }
    );
    
    lastTrackedValueRef.current = value;
  }, [baseRahn, listingId, propertyPrice, dangerZoneThreshold]);

  const handleSliderChange = (event, newValue) => {
    setCurrentRahn(newValue);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => triggerTrackEvent(newValue), 10000);
  };

  const handleSliderChangeCommitted = (event, newValue) => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => triggerTrackEvent(newValue), 10000);
  };

  const { convertedAmount, monthlyRent } = useMemo(() => {
    const converted = baseRahn - currentRahn;
    const rent = (converted / 100000000) * 3000000;
    return { convertedAmount: converted, monthlyRent: rent };
  }, [currentRahn, baseRahn]);

  const isBelowDangerZone = currentRahn < dangerZoneThreshold;

  const tooltipText = (
    <Box sx={{ fontSize: 13, lineHeight: 1.8, direction: "rtl", p: 0.5 }}>
      <p style={{ margin: "0 0 8px 0" }}>
        ودیعه پایه (رهن کامل) این ملک بین <strong>{formatReadable(minRahn)}</strong> تا <strong>{formatReadable(maxRahn)}</strong> تومان برآورد می‌شود.
      </p>
      <p style={{ margin: 0 }}>
        با کشیدن اسلایدر به سمت چپ، به ازای هر ۱۰۰ میلیون تومان کاهش ودیعه، ۳ میلیون تومان به اجاره ماهیانه اضافه می‌شود.
      </p>
    </Box>
  );

  return (
    <CardWrapper elevation={0}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <div
          style={{
            width: 42, height: 42, borderRadius: 12, background: "#eef2ff",
            display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 42px",
          }}
        >
          <HomeWorkIcon style={{ color: "#7a97ff", fontSize: 24 }} />
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#1f2937" }}>
              محاسبه رهن و اجاره
            </h3>
            <Tooltip title={tooltipText} arrow placement="top">
              <InfoOutlinedIcon 
                sx={{ color: "#9ca3af", fontSize: 20, cursor: "pointer", "&:hover": { color: "#7a97ff" } }} 
              />
            </Tooltip>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: "#6b7280", marginTop: 4 }}>
            اگه این ملک رو بخری، چقدر اجاره میره؟
          </p>
        </div>
      </div>

      <div style={{ background: "#f8faff", padding: "16px", borderRadius: 12, marginBottom: 24 }}>
        <p style={{ margin: 0, fontSize: 14, color: "#4b5563", lineHeight: 1.8 }}>
          بر اساس قیمت این ملک (<strong>{formatReadable(propertyPrice)} تومان</strong>)، ودیعه پایه این ملک بین{" "}
          <strong style={{ color: "#7a97ff" }}>{formatReadable(minRahn)}</strong> تا{" "}
          <strong style={{ color: "#7a97ff" }}>{formatReadable(maxRahn)}</strong> تومان برآورد می‌شود.
        </p>
      </div>

      <Box sx={{ px: 2, mb: 2 }}>
        <Typography gutterBottom sx={{ fontSize: 14, fontWeight: 700, color: "#374151", mb: 2 }}>
          با تغییر اسلایدر، مبلغ ودیعه را کم و به اجاره اضافه کنید:
        </Typography>
        
        <div dir="ltr">
          <Slider
            value={currentRahn}
            onChange={handleSliderChange}
            onChangeCommitted={handleSliderChangeCommitted}
            min={0}
            max={baseRahn}      
            step={10000000}     
            valueLabelDisplay="auto"
            valueLabelFormat={(value) => `${formatReadable(value)} تومان`}
            sx={{
              color: "#7a97ff",
              "& .MuiSlider-thumb": {
                width: 24,
                height: 24,
                backgroundColor: "#fff",
                border: "4px solid currentColor",
                "&:hover, &.Mui-focusVisible": { boxShadow: "0 0 0 8px rgba(122, 151, 255, 0.16)" },
              },
              "& .MuiSlider-valueLabel": {
                backgroundColor: "#1f2937",
                borderRadius: "8px",
                padding: "4px 8px",
                fontSize: "12px",
                direction: "rtl"
              }
            }}
          />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: "#9ca3af" }}>
          <span>ودیعه صفر</span>
          <span>ودیعه پایه ({formatReadable(baseRahn)})</span>
        </div>
      </Box>

      {isBelowDangerZone && (
        <div
          style={{
            marginTop: "4px",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: "6px",
            color: "#b91c1c",
            fontSize: "12px",
            fontWeight: 600,
          }}
        >
          <WarningAmberIcon sx={{ fontSize: 16 }} />
          <span>
            بهتره حداقل {formatReadable(dangerZoneThreshold)} ودیعه رو در نظر بگیرید تا در طول سال به مشکل نخورید.
          </span>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ 
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: 12, 
          padding: "16px", 
          textAlign: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.02)"
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#4b5563", marginBottom: 8 }}>
            <AccountBalanceWalletIcon fontSize="small" style={{ color: "#7a97ff" }} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>مبلغ ودیعه (پول پیش)</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#1f2937" }}>
            {formatNumber(currentRahn)} <span style={{ fontSize: 14, fontWeight: 500 }}>تومان</span>
          </div>
        </div>

        <div style={{ 
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: 12, 
          padding: "16px", 
          textAlign: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.02)"
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#4b5563", marginBottom: 8 }}>
            <HomeWorkIcon fontSize="small" style={{ color: "#7a97ff" }} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>اجاره ماهیانه</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#1f2937" }}>
            {formatNumber(monthlyRent)} <span style={{ fontSize: 14, fontWeight: 500 }}>تومان</span>
          </div>
        </div>
      </div>
      
      <div 
        style={{ 
          marginTop: 16, textAlign: "center", fontSize: 13, color: "#6b7280", 
          background: "#f9fafb", padding: "12px", borderRadius: 8,
          opacity: convertedAmount > 0 ? 1 : 0,
          transition: "opacity 0.2s ease-in-out",
        }}
      >
        شما <strong>{formatReadable(convertedAmount)} تومان</strong> از ودیعه را تبدیل به اجاره کردید.
      </div>
    </CardWrapper>
  );
};

export default React.memo(RahnToEjarehCalculator);