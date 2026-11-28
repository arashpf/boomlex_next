// components/cards/NeighborhoodPriceCard.js
import React from "react";
import PropTypes from "prop-types";
import { styled } from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

const CardWrapper = styled(Paper)(({ theme }) => ({
    padding: "20px", // 👈 اضافه کردن پدینگ 20 پیکسلی برای همه جهات
    margin:"20px",
    borderRadius: 12,
    border: "1px solid #e6e9f0",
    backgroundColor: "#ffffff",
    direction: "rtl",
    textAlign: "right",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    minHeight: "200px",
    [theme.breakpoints.down("sm")]: {
      padding: "16px", // در موبایل کمی کمتر برای جلوگیری از فشردگی
      minHeight: "auto",
    },
  }));

const formatPrice = (value) => {
  if (value === null || value === undefined) return "—";
  return Number(value).toLocaleString("fa-IR");
};

const NeighborhoodPriceCard = ({
  neighborhoodName,
  minPrice,
  maxPrice,
  updatedAt,
  variant = "full",
  className = "",
}) => {
  const isCompact = variant === "compact";

  return (
    <CardWrapper className={className} elevation={0}>
      <div>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 20, // فاصله بیشتر از اعداد
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: "#eef2ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flex: "0 0 38px",
            }}
          >
            <TrendingUpIcon style={{ color: "#7a97ff", fontSize: 22 }} />
          </div>
          <h3
            style={{
              margin: 0,
              fontSize: isCompact ? 15 : 17,
              fontWeight: 700,
              color: "#374151",
              lineHeight: 1.6,
            }}
          >
            میانگین قیمت هر متر آپارتمان نوساز
            {neighborhoodName ? ` در ${neighborhoodName}` : ""}
          </h3>
        </div>

        {/* Price Range */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 12,
            flexWrap: "wrap",
            marginBottom: 20, // فاصله از متن توضیح
          }}
        >
          <span
            style={{
              fontSize: isCompact ? 24 : 32, // بزرگ‌تر کردن اعداد
              fontWeight: 800,
              color: "#7a97ff",
              lineHeight: 1.2,
            }}
          >
            {formatPrice(minPrice)}
          </span>
          <span style={{ fontSize: 27, color: "#6b7280" }}>تا</span>
          <span
            style={{
              fontSize: isCompact ? 24 : 32,
              fontWeight: 800,
              color: "#7a97ff",
              lineHeight: 1.2,
            }}
          >
            {formatPrice(maxPrice)}
          </span>
          <span style={{ fontSize: 14, color: "#6b7280", fontWeight: 500 }}>
            میلیون تومان
          </span>
        </div>

        {/* Disclaimer */}
        <p
          style={{
            margin: 0,
            fontSize: 13,
            lineHeight: 1.9,
            color: "#6b7280",
            textAlign: "justify", // تراز کردن متن برای زیبایی بیشتر
          }}
        >
          این قیمت توسط کارشناس بوملکس در محله انتخاب شده ولی   
          نباید به تنهایی  مرجع قیمت نهایی در نظر گرفته شود
        </p>
      </div>

      {/* Updated At (Footer) */}
      {updatedAt && (
        <div
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: "1px dashed #e5e7eb",
            fontSize: 13,
            color: "#9ca3af",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>آخرین بروزرسانی</span>
          <span style={{ color: "#6b7280", fontWeight: 600 }}>{updatedAt}</span>
        </div>
      )}
    </CardWrapper>
  );
};

NeighborhoodPriceCard.propTypes = {
  neighborhoodName: PropTypes.string,
  minPrice: PropTypes.number,
  maxPrice: PropTypes.number,
  updatedAt: PropTypes.string,
  variant: PropTypes.oneOf(["full", "compact"]),
  className: PropTypes.string,
};

NeighborhoodPriceCard.defaultProps = {
  neighborhoodName: "",
  minPrice: null,
  maxPrice: null,
  updatedAt: "",
  variant: "full",
  className: "",
};

export default React.memo(NeighborhoodPriceCard);