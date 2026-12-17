import { ImageResponse } from "next/og";

export const alt = "Missouri Resource Guide: free, verified help in all 115 Missouri counties";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#083a7d",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#f7f1d7", letterSpacing: 2 }}>
          MISSOURI RESOURCE GUIDE
        </div>
        <div style={{ display: "flex", marginTop: 36, fontSize: 76, fontWeight: 700, lineHeight: 1.15 }}>
          Free, verified help in all 115 Missouri counties
        </div>
        <div style={{ display: "flex", marginTop: 40, height: 12, width: 240, background: "#d4af37" }} />
        <div style={{ display: "flex", marginTop: 40, fontSize: 34, color: "#e6eef8" }}>missouriresourceguide.org</div>
      </div>
    ),
    { ...size },
  );
}
