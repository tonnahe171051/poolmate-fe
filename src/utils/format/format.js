const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (amount) => {
  if (typeof amount !== "number") return "N/A";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

const getGameTypeLabel = (gameType) => {
  const types = { EightBall: "8-Ball", NineBall: "9-Ball", TenBall: "10-Ball" };
  return types[gameType] || gameType;
};

const getGameTypeColor = (gameType) => {
  const colors = { EightBall: "blue", NineBall: "green", TenBall: "orange" };
  return colors[gameType] || "default";
};

export { formatDate, formatCurrency, getGameTypeLabel, getGameTypeColor };
