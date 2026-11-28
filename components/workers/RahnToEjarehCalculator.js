// components/workers/RahnToEjarehCalculator.js
import React, { useState, useMemo } from "react";
import { styled } from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import Slider from "@mui/material/Slider";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import Tooltip from "@mui/material/Tooltip";

const CardWrapper = styled(Paper)(({ theme }) => ({
  padding: "24px",
  borderRadius: 16,
  border: "1px solid #e6e9f0",
  backgroundColor: "#ffffff",
  direction: "rtl",
  marginTop: "24px",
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

const RahnToEjarehCalculator = ({ propertyPrice }) => {
  const minRahn = propertyPrice * 0.10;
  const maxRahn = propertyPrice * 0.12;
  const baseRahn = (minRahn + maxRahn) / 2;

  const [currentRahn, setCurrentRahn] = useState(baseRahn);

  const handleSliderChange = (event, newValue) => {
    setCurrentRahn(newValue);
  };

  const { convertedAmount, monthlyRent } = useMemo(() => {
    const converted = baseRahn - currentRahn;
    const rent = (converted / 100000000) * 3000000;
    return { convertedAmount: converted, monthlyRent: rent };
  }, [currentRahn, baseRahn]);

  const tooltipText = (
    <Box sx={{ fontSize: 13, lineHeight: 1.8, direction: "rtl", p: 0.5 }}>
      <p style={{ margin: "0 0 8px 0" }}>
        رهن کامل این ملک بین <strong>{formatReadable(minRahn)}</strong> تا <strong>{formatReadable(maxRahn)}</strong> تومان برآورد می‌شود.
      </p>
      <p style={{ margin: 0 }}>
        مبلغ پایه برای محاسبه، میانگین این دو عدد (<strong>{formatReadable(baseRahn)} تومان</strong>) است.
        <br />
        با کشیدن اسلایدر به سمت چپ، به ازای هر ۱۰۰ میلیون تومان کاهش رهن، ۳ میلیون تومان به اجاره ماهیانه اضافه می‌شود.
      </p>
    </Box>
  );

  return (
    <CardWrapper elevation={0}>
      {/* Header with Tooltip */}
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
                sx={{ 
                  color: "#9ca3af", 
                  fontSize: 20, 
                  cursor: "pointer",
                  transition: "color 0.2s",
                  "&:hover": { color: "#7a97ff" } 
                }} 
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
          بر اساس قیمت این ملک (<strong>{formatReadable(propertyPrice)} تومان</strong>)، رهن کامل این ملک بین{" "}
          <strong style={{ color: "#7a97ff" }}>{formatReadable(minRahn)}</strong> تا{" "}
          <strong style={{ color: "#7a97ff" }}>{formatReadable(maxRahn)}</strong> تومان برآورد می‌شود.
        </p>
      </div>

      {/* Slider Section */}
      <Box sx={{ px: 2, mb: 4 }}>
        <Typography gutterBottom sx={{ fontSize: 14, fontWeight: 700, color: "#374151", mb: 2 }}>
          با تغییر اسلایدر، مبلغ رهن را کم و به اجاره اضافه کنید:
        </Typography>
        
        {/* We wrap the slider in dir="ltr" so the min (0) is on the left and max (base) is on the right visually */}
        <div dir="ltr">
          <Slider
            value={currentRahn}
            onChange={handleSliderChange}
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
                direction: "rtl" // Ensure text inside tooltip is RTL
              }
            }}
          />
        </div>

        {/* Labels under slider - forced RTL to put full Rahn on the right */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: "#9ca3af" }}>
          
          <span>رهن کامل ({formatReadable(baseRahn)})</span>
          <span>رهن صفر (اجاره کامل)</span>
        </div>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* Results */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "16px", textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#166534", marginBottom: 8 }}>
            <AccountBalanceWalletIcon fontSize="small" />
            <span style={{ fontSize: 14, fontWeight: 600 }}>مبلغ رهن (ودیعه)</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#15803d" }}>
            {formatNumber(currentRahn)} <span style={{ fontSize: 14 }}>تومان</span>
          </div>
        </div>

        <div style={{ background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: 12, padding: "16px", textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#9a3412", marginBottom: 8 }}>
            <HomeWorkIcon fontSize="small" />
            <span style={{ fontSize: 14, fontWeight: 600 }}>اجاره ماهیانه</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#c2410c" }}>
            {formatNumber(monthlyRent)} <span style={{ fontSize: 14 }}>تومان</span>
          </div>
        </div>
      </div>
      
           {/* Always render the wrapper to prevent Layout Shift */}
           <div 
        style={{ 
          marginTop: 16, 
          textAlign: "center", 
          fontSize: 13, 
          color: "#6b7280", 
          background: "#f9fafb", 
          padding: "12px", 
          borderRadius: 8,
          // Hide visually if 0, but keep space reserved
          opacity: convertedAmount > 0 ? 1 : 0,
          transition: "opacity 0.2s ease-in-out",
          // Prevent interaction if invisible
          pointerEvents: convertedAmount > 0 ? "auto" : "none" 
        }}
      >
        شما <strong>{formatReadable(convertedAmount)} تومان</strong> از رهن را تبدیل به اجاره کردید (هر ۱۰۰ میلیون رهن = ۳ میلیون اجاره).
      </div>
    </CardWrapper>
  );
};

export default React.memo(RahnToEjarehCalculator);