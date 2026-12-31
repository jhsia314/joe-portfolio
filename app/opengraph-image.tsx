import { ImageResponse } from "next/og";

export const alt =
  "Joe Hsia, Design Leadership across Consumer, Enterprise, and AI";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#07080a",
          color: "#f5f5f7",
          padding: "72px 84px",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 20,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#91919b",
          }}
        >
          <span>Design Leadership · Consumer · Enterprise · AI</span>
          <span>joehsia.com</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontSize: 96,
              fontWeight: 700,
              letterSpacing: "-0.045em",
              lineHeight: 0.96,
              color: "#f5f5f7",
            }}
          >
            Joe Hsia
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              lineHeight: 1.25,
              color: "#b6b6be",
              maxWidth: 880,
            }}
          >
            Design leadership where scale, craft, and AI meet.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(245, 245, 247, 0.16)",
            paddingTop: 28,
            fontSize: 22,
            color: "#b6b6be",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: "#3ea6ff",
              }}
            />
            <span>Sr. Director, Product Design (AI) at HackerOne</span>
          </div>
          <span style={{ color: "#91919b" }}>
            Yahoo · Google · Meta · Verily · Safe
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
