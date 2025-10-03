import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || "https://localhost:7127/api",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

const getTournaments = async (
  gameType = null,
  pageIndex = 1,
  pageSize = 10
) => {
  try {
    const params = {
      pageIndex,
      pageSize,
    };
    if (gameType) {
      params.gameType = gameType;
    }
    const response = await api.get(`Tournaments`, { params });
    return response.data;
  } catch (error) {
    console.error(
      "Error fetching tournaments:",
      error.response || error.message
    );
    throw error;
  }
};

const getDefaultImage = (gameType) => {
  const imageMap = {
    EightBall:
      "https://digitalpool.com/static/media/tournament-thumb-8ball.8c9fe4916e098d3cee60.png",
    NineBall:
      "https://digitalpool.com/static/media/tournament-thumb-9ball.123fcc2925eb8acc5263.png",
    TenBall:
      "https://digitalpool.com/static/media/tournament-thumb-10ball.3f195aa5eecec9e4379f.png",
  };
  return imageMap[gameType];
};

const tournamentService = {
  getTournaments,
  getDefaultImage,
};

export default tournamentService;
