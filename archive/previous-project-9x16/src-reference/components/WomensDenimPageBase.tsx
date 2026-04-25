import React from "react";

const iconStyle: React.CSSProperties = {
  width: 16,
  height: 16,
  display: "block",
};

const TopIcon: React.FC<{ kind: "search" | "user" | "cart" }> = ({ kind }) => {
  if (kind === "search") {
    return (
      <svg viewBox="0 0 24 24" fill="none" style={iconStyle}>
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
        <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "user") {
    return (
      <svg viewBox="0 0 24 24" fill="none" style={iconStyle}>
        <circle cx="12" cy="8" r="3.4" stroke="currentColor" strokeWidth="1.8" />
        <path d="M5.5 19.2C6.3 16.2 8.7 14.8 12 14.8C15.3 14.8 17.7 16.2 18.5 19.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" style={iconStyle}>
      <path d="M5.4 7.6H20L18.4 18.8H7.3L5.4 7.6Z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9.2 7.6V6.8C9.2 5.1 10.5 3.8 12.2 3.8C13.9 3.8 15.2 5.1 15.2 6.8V7.6" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
};

type WomensDenimPageBaseProps = {
  appearProgress?: number;
};

export const WomensDenimPageBase: React.FC<WomensDenimPageBaseProps> = ({ appearProgress = 1 }) => {
  const progress = Math.max(0, Math.min(1, appearProgress));
  const appear = progress;
  const offsetY = 24 * (1 - progress);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        background: "#ededed",
        color: "#161616",
        fontFamily: "Arial, Helvetica, sans-serif",
        opacity: appear,
        transform: `translateY(${offsetY}px)`,
      }}
    >
      <div
        style={{
          height: 58,
          borderBottom: "1px solid #d8d8d8",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 26px",
          fontSize: 12,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          background: "#f4f4f4",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <div style={{ fontWeight: 700, letterSpacing: "0.06em" }}>VYON Test Store</div>
          <div style={{ display: "flex", gap: 22, fontWeight: 700 }}>
            <span>Home</span>
            <span>Catalog</span>
            <span>Contact</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontWeight: 700 }}>USD</span>
          <div style={{ display: "flex", gap: 14 }}>
            <TopIcon kind="search" />
            <TopIcon kind="user" />
            <TopIcon kind="cart" />
          </div>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          width: "100%",
          display: "grid",
          gridTemplateColumns: "61% 39%",
          minHeight: 0,
        }}
      >
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
          }}
        >
          <img
            src={"/Women's Denim Overall - VYON Test Store_files/5(1).png"}
            alt="Women’s Denim Overall"
            style={{
              height: "106%",
              width: "auto",
              objectFit: "contain",
              marginTop: "-18px",
            }}
          />
        </div>

        <div
          style={{
            padding: "72px 52px 0 26px",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 56,
              lineHeight: 1.05,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              fontWeight: 900,
              maxWidth: 520,
            }}
          >
            Women&apos;s Denim Overall
          </h1>

          <div style={{ marginTop: 20, fontSize: 36, fontWeight: 700 }}>$65.00 USD</div>
          <div style={{ marginTop: 14, fontSize: 22, color: "#444" }}>
            Classic denim overall with multiple pockets.
          </div>

          <button
            type="button"
            style={{
              marginTop: 26,
              width: 520,
              height: 52,
              borderRadius: 12,
              border: "none",
              background: "#070707",
              color: "#fff",
              fontWeight: 700,
              fontSize: 17,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Try It On
          </button>

          <div style={{ display: "flex", marginTop: 18, width: 520, gap: 12 }}>
            <div
              style={{
                flex: "0 0 130px",
                height: 52,
                background: "#f7f7f7",
                border: "1px solid #d8d8d8",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 16px",
                fontSize: 24,
              }}
            >
              <span style={{ opacity: 0.4 }}>-</span>
              <span style={{ fontSize: 20 }}>1</span>
              <span>+</span>
            </div>

            <button
              type="button"
              style={{
                flex: 1,
                height: 52,
                border: "none",
                background: "#b52828",
                color: "#fff",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                fontSize: 16,
              }}
            >
              Add to Cart
            </button>
          </div>

          <button
            type="button"
            style={{
              marginTop: 10,
              width: 520,
              height: 52,
              border: "none",
              background: "#b52828",
              color: "#fff",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              fontSize: 16,
            }}
          >
            Buy It Now
          </button>
        </div>
      </div>
    </div>
  );
};

