import React, { useState, useMemo } from "react";
import { styled } from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import { trackEvent } from "../../lib/track";

const CardWrapper = styled(Paper)(({ theme }) => ({
  padding: "24px",
  borderRadius: 16,
  border: "1px solid #e6e9f0",
  backgroundColor: "#ffffff",
  direction: "rtl",
  marginTop: 0, // 👈 حذف فاصله از بالا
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

const LoanCalculatorCard = ({ propertyPrice, listingId, cityCategory = "small_city" }) => {
  const [isMarried, setIsMarried] = useState(false);
  const [childrenCount, setChildrenCount] = useState(0);
  const [infoModalOpen, setInfoModalOpen] = useState(false);

  const tese_price = 149; 

  const calculateInstallment = (loanAmount) => {
    if (loanAmount <= 0) return 0;
    const interestRate = 22.5;
    const months = 144;
    const monthlyRate = (interestRate / 100) / 12;
    
    const x = Math.pow(1 + monthlyRate, months);
    return (loanAmount * monthlyRate * x) / (x - 1);
  };

  const loanDetails = useMemo(() => {
    let baseLoan = 0;
    
    if (cityCategory === "metro_police") { 
      baseLoan = isMarried ? 2000000000 : 1000000000;
    } else if (cityCategory === "big_city") { 
      baseLoan = isMarried ? 1600000000 : 800000000;
    } else { 
      baseLoan = isMarried ? 1200000000 : 600000000;
    }

    const baseJaeleh = 400000000;
    const childBonusPercentage = Math.min(childrenCount, 4) * 0.25;
    
    const finalLoan = baseLoan * (1 + childBonusPercentage);
    const finalJaeleh = baseJaeleh * (1 + childBonusPercentage);

    const totalLoan = finalLoan + finalJaeleh;
    const monthlyInstallment = calculateInstallment(totalLoan);

    const tesehCount = totalLoan / 500000;
    const tesehCost = tesehCount * tese_price * 1000;

    return {
      totalLoan,
      monthlyInstallment,
      tesehCount,
      tesehCost,
    };
  }, [cityCategory, isMarried, childrenCount, tese_price]);

  const handleInteraction = (newIsMarried, newChildren) => {
    trackEvent(
      "loan_calculator_interaction",
      {
        listing_id: listingId,
        property_price: propertyPrice,
        city_category: cityCategory,
        is_married: newIsMarried,
        children_count: newChildren,
        total_loan: loanDetails.totalLoan,
        monthly_installment: loanDetails.monthlyInstallment,
      }
    );
  };

  const handleMaritalChange = (status) => {
    setIsMarried(status);
    handleInteraction(status, childrenCount);
  };

  const handleChildrenChange = (count) => {
    setChildrenCount(count);
    handleInteraction(isMarried, count);
  };

  const childOptions = [
    { label: "بدون فرزند", value: 0 },
    { label: "۱", value: 1 },
    { label: "۲", value: 2 },
    { label: "۳", value: 3 },
    { label: "۴ و بیشتر", value: 4 },
  ];

  const tooltipText = (
    <Box sx={{ fontSize: 13, lineHeight: 1.8, direction: "rtl", p: 0.5 }}>
      <p style={{ margin: "0 0 8px 0" }}>
        محاسبات بر اساس سقف تسهیلات بانک مسکن (بافت نو)، نرخ سود ۲۲.۵٪ و مدت بازپرداخت ۱۴۴ ماهه انجام شده است.
      </p>
      <p style={{ margin: 0 }}>
        برای دریافت این وام، نیاز به خرید اوراق حق تقدم (تسه) دارید. هزینه ذکر شده یک تخمین بر اساس نرخ امروز (هر برگ {tese_price} هزار تومان) است.
      </p>
    </Box>
  );

  return (
    <>
      <CardWrapper elevation={0}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AccountBalanceIcon style={{ color: "#7a97ff", fontSize: 24 }} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#1f2937" }}>محاسبه وام مسکن</h3>
              <Tooltip title={tooltipText} arrow placement="top">
                <InfoOutlinedIcon sx={{ color: "#9ca3af", fontSize: 20, cursor: "pointer" }} />
              </Tooltip>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#6b7280", marginTop: 4 }}>سقف وام و قسط ماهیانه خود را محاسبه کنید</p>
          </div>
        </div>

        {/* تنظیمات تاهل */}
        <div style={{ marginBottom: 20 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#374151", mb: 1 }}>وضعیت تاهل</Typography>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => handleMaritalChange(false)}
              style={{
                flex: 1, padding: "10px", borderRadius: 8, border: "1px solid",
                borderColor: !isMarried ? "#7a97ff" : "#d1d5db",
                background: "#fff", // 👈 پس‌زمینه سفید برای همه حالت‌ها (Flat)
                color: !isMarried ? "#7a97ff" : "#6b7280",
                fontWeight: 700, cursor: "pointer", transition: "all 0.2s"
              }}
            >
              مجرد
            </button>
            <button
              onClick={() => handleMaritalChange(true)}
              style={{
                flex: 1, padding: "10px", borderRadius: 8, border: "1px solid",
                borderColor: isMarried ? "#7a97ff" : "#d1d5db",
                background: "#fff", // 👈 پس‌زمینه سفید
                color: isMarried ? "#7a97ff" : "#6b7280",
                fontWeight: 700, cursor: "pointer", transition: "all 0.2s"
              }}
            >
              متاهل
            </button>
          </div>
        </div>

        {/* تنظیمات تعداد فرزند */}
        <div style={{ marginBottom: 24 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#374151", mb: 1 }}>تعداد فرزند</Typography>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {childOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleChildrenChange(option.value)}
                style={{
                  flex: 1,
                  minWidth: "60px",
                  padding: "10px 4px",
                  borderRadius: 8,
                  border: "1px solid",
                  borderColor: childrenCount === option.value ? "#7a97ff" : "#d1d5db",
                  background: "#fff", // 👈 پس‌زمینه سفید (Flat)
                  color: childrenCount === option.value ? "#7a97ff" : "#6b7280",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  whiteSpace: "nowrap",
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <Divider sx={{ mb: 3 }} />

        {/* نتایج */}
        <div style={{ background: "#f8faff", padding: "16px", borderRadius: 12, marginBottom: 16 }}>
          <p style={{ margin: 0, fontSize: 14, color: "#4b5563", lineHeight: 1.8 }}>
            با این شرایط، سقف وام شما <strong style={{ color: "#7a97ff" }}>{formatReadable(loanDetails.totalLoan)} تومان</strong> است.
          </p>
          <p style={{ margin: "8px 0 0", fontSize: 13, color: "#9a3412", lineHeight: 1.8, fontWeight: 600 }}>
            ⚠️ برای دریافت این وام، به حدود <strong>{formatNumber(loanDetails.tesehCount)}</strong> برگ اوراق (تسه) نیاز دارید که هزینه تقریبی آن <strong>{formatReadable(loanDetails.tesehCost)} تومان</strong> می‌شود (هر برگ تقریباً {tese_price} هزار تومان).
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          {/* قسط ماهیانه — Flat Design */}
          <div style={{ 
            background: "#ffffff", 
            border: "1px solid #e5e7eb", 
            borderRadius: 12, 
            padding: "16px", 
            textAlign: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.02)" 
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#4b5563", marginBottom: 8 }}>
              <ReceiptLongIcon fontSize="small" style={{ color: "#7a97ff" }} />
              <span style={{ fontSize: 14, fontWeight: 600 }}>قسط ماهیانه</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#1f2937" }}>
              {formatNumber(loanDetails.monthlyInstallment)} <span style={{ fontSize: 14, fontWeight: 500 }}>تومان</span>
            </div>
          </div>

          {/* مدت بازپرداخت — Flat Design */}
          <div style={{ 
            background: "#ffffff", 
            border: "1px solid #e5e7eb", 
            borderRadius: 12, 
            padding: "16px", 
            textAlign: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.02)" 
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#4b5563", marginBottom: 8 }}>
              <AccountBalanceIcon fontSize="small" style={{ color: "#7a97ff" }} />
              <span style={{ fontSize: 14, fontWeight: 600 }}>مدت بازپرداخت</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#1f2937" }}>
              ۱۴۴ <span style={{ fontSize: 14, fontWeight: 500 }}>ماه</span>
            </div>
          </div>
        </div>

        {/* دکمه اطلاعات بیشتر */}
        <button
          onClick={() => setInfoModalOpen(true)}
          style={{
            width: "100%",
            background: "transparent",
            border: "1px dashed #7a97ff",
            color: "#7a97ff",
            padding: "12px",
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            transition: "background 0.2s"
          }}
        >
          <InfoOutlinedIcon fontSize="small" />
          اطلاعات بیشتر درباره وام و اوراق تسه
        </button>
      </CardWrapper>

      {/* مودال اطلاعات بیشتر */}
      <Dialog 
        open={infoModalOpen} 
        onClose={() => setInfoModalOpen(false)} 
        maxWidth="md" 
        fullWidth
        scroll="paper"
        sx={{ 
          "& .MuiDialog-paper": { 
            borderRadius: "24px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
            overflow: "hidden"
          },
          "& .MuiBackdrop-root": {
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            backdropFilter: "blur(4px)"
          }
        }}
      >
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          padding: "20px 28px", 
          borderBottom: "1px solid #f0f0f0",
          background: "#fafafa"
        }}>
          <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#1f2937" }}>
            راهنمای جامع وام مسکن و اوراق تسه
          </Typography>
          <IconButton 
            onClick={() => setInfoModalOpen(false)}
            sx={{ 
              backgroundColor: "#fff", 
              border: "1px solid #eee",
              "&:hover": { backgroundColor: "#f0f0f0" }
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </div>
        
        <DialogContent sx={{ p: { xs: 2, md: 4 }, direction: "rtl", color: "#4b5563", lineHeight: 1.9, fontSize: 14 }}>
          <h4 style={{ color: "#7a97ff", marginTop: 0, fontSize: 16 }}>۱. اوراق تسه (حق تقدم) چیست؟</h4>
          <p>
            بانک مسکن برای پرداخت وام، به جای اینکه شما یک سال پول در بانک سپرده‌گذاری کنید، از سیستم «اوراق حق تقدم» استفاده می‌کند. 
            افرادی که قبلاً سپرده‌گذاری کرده‌اند، این حق تقدم را در بورس (فرابورس) به فروش می‌گذارند. شما با خرید این اوراق، در واقع حق استفاده از وام آن‌ها را می‌خرید و سریع‌تر به وام می‌رسید.
          </p>
          <p>
            <strong>قیمت هر برگه:</strong> هر برگ اوراق تسه معادل <strong>۵۰۰,۰۰۰ تومان وام</strong> است. قیمت خرید این برگه‌ها در بورس متغیر است، اما در حال حاضر (نرخ تقریبی) حدود <strong>۱۴۹ هزار تومان</strong> برای هر برگه است.
          </p>

          <h4 style={{ color: "#7a97ff", marginTop: 24, fontSize: 16 }}>۲. سقف وام چقدر است؟</h4>
          <p>
            سقف وام به سه فاکتور بستگی دارد: <strong>شهر محل خرید</strong>، <strong>وضعیت تاهل (مجرد/متاهل)</strong> و <strong>تعداد فرزند</strong>.
          </p>
          <ul style={{ paddingRight: 20, marginBottom: 20 }}>
            <li style={{ marginBottom: 8 }}><strong>تهران:</strong> فردی ۱ میلیارد، زوجین ۲ میلیارد.</li>
            <li style={{ marginBottom: 8 }}><strong>شهرهای بزرگ (بالای ۲۰۰ هزار نفر):</strong> فردی ۸۰۰ میلیون، زوجین ۱ میلیارد و ۶۰۰ میلیون.</li>
            <li style={{ marginBottom: 8 }}><strong>شهرهای کوچک:</strong> فردی ۶۰۰ میلیون، زوجین ۱ میلیارد و ۲۰۰ میلیون.</li>
          </ul>
          <p>
            <strong>وام جعاله:</strong> علاوه بر وام خرید، یک وام ۴۰۰ میلیون تومانی جعاله (برای تعمیرات) هم به این مبالغ اضافه می‌شود.
          </p>

          <h4 style={{ color: "#7a97ff", marginTop: 24, fontSize: 16 }}>۳. قانون جوانی جمعیت (فرزندآوری)</h4>
          <p>
            طبق قانون جدید، به ازای هر فرزند زیر ۲۰ سال، <strong>۲۵ درصد</strong> به سقف کل وام (هم خرید و هم جعاله) اضافه می‌شود. این افزایش برای ۴ فرزند و بیشتر، تا سقف ۱۰۰ درصد (دو برابر) ادامه دارد.
          </p>

          <h4 style={{ color: "#7a97ff", marginTop: 24, fontSize: 16 }}>۴. شرایط بازپرداخت</h4>
          <p>
            نرخ سود این وام در بافت‌های نو <strong>۲۲.۵ درصد</strong> است و حداکثر مدت بازپرداخت آن <strong>۱۴۴ ماه (۱۲ سال)</strong> به روش ساده (اقساط ثابت) می‌باشد.
          </p>
          
          <div style={{ background: "#f8faff", padding: "16px", borderRadius: "12px", marginTop: 24, border: "1px solid #e6e9f0" }}>
            <p style={{ margin: 0, fontSize: 13, color: "#6b7280" }}>
              <strong>توجه:</strong> محاسبات این کارت تقریبی است و ممکن است بانک مسکن بسته به شرایط اعتبارسنجی و بخشنامه‌های جدید، اعداد کمی متفاوتی اعلام کند.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default React.memo(LoanCalculatorCard);