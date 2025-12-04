import React from "react";

const MATCH_WIDTH = 260; // Phải khớp với config ở ViewBracket
const GAP_X = 100; // Phải khớp với config ở ViewBracket

const MatchConnector = ({ type, height, color = "#cbd5e1" }) => {
  // type: "straight" | "down" | "up"
  // height: Chiều cao dọc của nhánh nối (khoảng cách tới tâm match tiếp theo)

  if (!type) return null;

  // Cấu hình SVG
  const lineWidth = 2;
  const horizontalDist = GAP_X / 2; // Đi ngang 50% khoảng cách cột

  // Style chung cho container SVG
  const svgStyle = {
    position: "absolute",
    right: -GAP_X, // Đẩy sang bên phải để lấp đầy khoảng trống giữa 2 cột
    top: "50%", // Bắt đầu từ giữa match hiện tại
    width: `${GAP_X}px`,
    height: type === "straight" ? "2px" : `${Math.abs(height)}px`,
    pointerEvents: "none",
    overflow: "visible",
    zIndex: 0,
    // Nếu nối lên trên (up), SVG phải dịch chuyển lên trên
    transform: type === "up" ? `translateY(-${height}px)` : "none",
  };

  return (
    <svg style={svgStyle}>
      {/* 1. Đi thẳng ngang (dành cho Loser bracket khi round không bị giảm số lượng) */}
      {type === "straight" && (
        <line
          x1="0"
          y1="0"
          x2={GAP_X}
          y2="0"
          stroke={color}
          strokeWidth={lineWidth}
        />
      )}

      {/* 2. Nối xuống dưới (Merge Down) */}
      {type === "down" && (
        <path
          d={`M 0 0 L ${horizontalDist} 0 L ${horizontalDist} ${height} L ${GAP_X} ${height}`}
          fill="none"
          stroke={color}
          strokeWidth={lineWidth}
        />
      )}

      {/* 3. Nối lên trên (Merge Up) */}
      {/* Do SVG đã translateY lên trên, ta vẽ từ đáy (height) lên đỉnh (0) */}
      {type === "up" && (
        <path
          d={`M 0 ${height} L ${horizontalDist} ${height} L ${horizontalDist} 0 L ${GAP_X} 0`}
          fill="none"
          stroke={color}
          strokeWidth={lineWidth}
        />
      )}
    </svg>
  );
};

export default MatchConnector;
