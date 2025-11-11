import { rest } from "msw";

const BASE_URL = "https://localhost:7127/api";

export const handlers = [
  // ==================== AUTH ====================

  // POST /api/Auth/login
  rest.post(`${BASE_URL}/Auth/login`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        token: "mock-jwt-token",
        userId: "123",
        userName: "testuser",
        userEmail: "test@example.com",
        roles: ["User"],
      })
    );
  }),

  // ==================== TOURNAMENTS ====================

  // GET /api/Tournaments/{id}
  rest.get(`${BASE_URL}/Tournaments/:id`, (req, res, ctx) => {
    const { id } = req.params;
    return res(
      ctx.json({
        id: parseInt(id),
        name: "Test Tournament",
        description: "A test tournament for integration tests",
        startUtc: "2025-11-10T10:00:00Z",
        endUtc: "2025-11-10T18:00:00Z",
        isPublic: true,
        onlineRegistrationEnabled: true,
        status: "Upcoming",
        playerType: "Singles",
        bracketType: "SingleElimination",
        gameType: "NineBall",
        bracketOrdering: "Random",
        bracketSizeEstimate: 8,
        winnersRaceTo: 7,
        losersRaceTo: 5,
        finalsRaceTo: 9,
        rule: "WNT",
        breakFormat: "WinnerBreak",
        entryFee: 50000,
        adminFee: 5000,
        addedMoney: 100000,
        payoutMode: "Template",
        totalPrize: 545000,
        totalPlayers: 8,
        totalTables: 4,
        isMultiStage: false,
        creatorName: "Test User",
        venue: {
          id: 1,
          name: "Test Billiards Hall",
          address: "123 Test Street",
          city: "Ho Chi Minh City",
        },
      })
    );
  }),

  // POST /api/Tournaments (Create)
  rest.post(`${BASE_URL}/Tournaments`, (req, res, ctx) => {
    return res(ctx.status(200), ctx.json({ id: 1 }));
  }),

  // PUT /api/Tournaments/{id} (Update)
  rest.put(`${BASE_URL}/Tournaments/:id`, (req, res, ctx) => {
    const { id } = req.params;
    return res(ctx.status(200), ctx.json({ id: parseInt(id) }));
  }),

  // DELETE /api/Tournaments/{id}
  rest.delete(`${BASE_URL}/Tournaments/:id`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({ message: "Tournament deleted successfully" })
    );
  }),

  // GET /api/Tournaments/my-tournaments
  rest.get(`${BASE_URL}/Tournaments/my-tournaments`, (req, res, ctx) => {
    const url = new URL(req.url);
    const pageIndex = parseInt(url.searchParams.get("pageIndex") || "1");
    const pageSize = parseInt(url.searchParams.get("pageSize") || "10");

    return res(
      ctx.json({
        items: [
          {
            id: 1,
            name: "My Tournament 1",
            status: "Upcoming",
            totalPlayers: 8,
            gameType: "NineBall",
            bracketType: "SingleElimination",
            createdAt: "2025-11-01T10:00:00Z",
            venue: { id: 1, name: "Hall 1", city: "HCMC" },
          },
          {
            id: 2,
            name: "My Tournament 2",
            status: "InProgress",
            totalPlayers: 16,
            gameType: "EightBall",
            bracketType: "DoubleElimination",
            createdAt: "2025-11-05T10:00:00Z",
            venue: { id: 2, name: "Hall 2", city: "Hanoi" },
          },
        ],
        totalRecords: 2,
        pageIndex,
        pageSize,
      })
    );
  }),

  // ==================== PAYOUT ====================

  // POST /api/Tournaments/payout/preview
  rest.post(`${BASE_URL}/Tournaments/payout/preview`, (req, res, ctx) => {
    // In MSW v1, we can't easily access request body in sync way
    // For demo purposes, return a mock response
    const total = 500000; // Mock total

    return res(
      ctx.json({
        players: 8,
        total,
        breakdown: [
          { rank: 1, percent: 40, amount: total * 0.4 },
          { rank: 2, percent: 25, amount: total * 0.25 },
          { rank: 3, percent: 15, amount: total * 0.15 },
          { rank: 4, percent: 10, amount: total * 0.1 },
          { rank: 5, percent: 10, amount: total * 0.1 },
        ],
      })
    );
  }),

  // GET /api/Tournaments/payout-templates
  rest.get(`${BASE_URL}/Tournaments/payout-templates`, (req, res, ctx) => {
    return res(
      ctx.json([
        {
          id: 1,
          name: "8-16 Players Standard",
          minPlayers: 8,
          maxPlayers: 16,
          places: 5,
          percentages: [
            { rank: 1, percent: 40 },
            { rank: 2, percent: 25 },
            { rank: 3, percent: 15 },
            { rank: 4, percent: 10 },
            { rank: 5, percent: 10 },
          ],
        },
      ])
    );
  }),

  // ==================== VENUES ====================

  // GET /api/Venues/search
  rest.get(`${BASE_URL}/Venues/search`, (req, res, ctx) => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") || "";

    return res(
      ctx.json([
        {
          id: 1,
          name: `Test Venue ${q}`,
          address: "123 Test St",
          city: "Ho Chi Minh City",
          phone: "0123456789",
        },
        {
          id: 2,
          name: `Another Venue ${q}`,
          address: "456 Another St",
          city: "Hanoi",
          phone: "0987654321",
        },
      ])
    );
  }),
];
