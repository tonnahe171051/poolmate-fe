import { http, HttpResponse } from "msw";

const BASE_URL = "https://localhost:7127/api";

export const handlers = [
  // ==================== TOURNAMENTS ====================

  // GET /api/Tournaments/{id}
  http.get(`${BASE_URL}/Tournaments/:id`, ({ params }) => {
    const { id } = params;
    return HttpResponse.json({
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
      isMultiStage: false, // Add for multi-stage support
      creatorName: "Test User",
      venue: {
        id: 1,
        name: "Test Billiards Hall",
        address: "123 Test Street",
        city: "Ho Chi Minh City",
      },
    });
  }),

  // POST /api/Tournaments (Create)
  http.post(`${BASE_URL}/Tournaments`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(
      { id: 1 }, // Mock created tournament ID
      { status: 200 }
    );
  }),

  // PUT /api/Tournaments/{id} (Update)
  http.put(`${BASE_URL}/Tournaments/:id`, async ({ request, params }) => {
    const body = await request.json();
    return HttpResponse.json({ id: parseInt(params.id) }, { status: 200 });
  }),

  // DELETE /api/Tournaments/{id}
  http.delete(`${BASE_URL}/Tournaments/:id`, ({ params }) => {
    return HttpResponse.json(
      { message: "Tournament deleted successfully" },
      { status: 200 }
    );
  }),

  // GET /api/Tournaments/my-tournaments
  http.get(`${BASE_URL}/Tournaments/my-tournaments`, ({ request }) => {
    const url = new URL(request.url);
    const pageIndex = parseInt(url.searchParams.get("pageIndex") || "1");
    const pageSize = parseInt(url.searchParams.get("pageSize") || "10");

    return HttpResponse.json({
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
    });
  }),

  // ==================== PAYOUT ====================

  // POST /api/Tournaments/payout/preview
  http.post(`${BASE_URL}/Tournaments/payout/preview`, async ({ request }) => {
    const body = await request.json();
    const { players, entryFee, adminFee, addedMoney } = body;

    const total = players * (entryFee - adminFee) + addedMoney;

    return HttpResponse.json({
      players,
      total,
      breakdown: [
        { rank: 1, percent: 40, amount: total * 0.4 },
        { rank: 2, percent: 25, amount: total * 0.25 },
        { rank: 3, percent: 15, amount: total * 0.15 },
        { rank: 4, percent: 10, amount: total * 0.1 },
        { rank: 5, percent: 10, amount: total * 0.1 },
      ],
    });
  }),

  // GET /api/Tournaments/payout-templates
  http.get(`${BASE_URL}/Tournaments/payout-templates`, () => {
    return HttpResponse.json([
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
    ]);
  }),

  // ==================== BRACKET ====================

  // GET /api/Tournaments/{id}/bracket/preview
  http.get(`${BASE_URL}/Tournaments/:id/bracket/preview`, ({ params }) => {
    return HttpResponse.json({
      tournamentId: parseInt(params.id),
      isMultiStage: false,
      stage1: {
        stageNo: 1,
        type: "SingleElimination",
        ordering: "Random",
        bracketSize: 8,
        rounds: [
          {
            roundNo: 1,
            matches: [
              {
                positionInRound: 1,
                p1Name: "Player 1",
                p1Seed: null,
                p2Name: "Player 2",
                p2Seed: null,
              },
              {
                positionInRound: 2,
                p1Name: "Player 3",
                p1Seed: null,
                p2Name: "Player 4",
                p2Seed: null,
              },
              {
                positionInRound: 3,
                p1Name: "Player 5",
                p1Seed: null,
                p2Name: "Player 6",
                p2Seed: null,
              },
              {
                positionInRound: 4,
                p1Name: "Player 7",
                p1Seed: null,
                p2Name: "Player 8",
                p2Seed: null,
              },
            ],
          },
          {
            roundNo: 2,
            matches: [
              {
                positionInRound: 1,
                p1Name: null,
                p1Seed: null,
                p2Name: null,
                p2Seed: null,
              },
              {
                positionInRound: 2,
                p1Name: null,
                p1Seed: null,
                p2Name: null,
                p2Seed: null,
              },
            ],
          },
          {
            roundNo: 3,
            matches: [
              {
                positionInRound: 1,
                p1Name: null,
                p1Seed: null,
                p2Name: null,
                p2Seed: null,
              },
            ],
          },
        ],
      },
      stage2: null,
    });
  }),

  // POST /api/Tournaments/{id}/bracket/create
  http.post(`${BASE_URL}/Tournaments/:id/bracket/create`, ({ params }) => {
    return HttpResponse.json(
      { message: "Bracket created successfully" },
      { status: 204 }
    );
  }),

  // ==================== PLAYERS ====================

  // GET /api/Tournaments/{id}/players
  http.get(`${BASE_URL}/Tournaments/:id/players`, ({ params }) => {
    return HttpResponse.json([
      {
        id: 1,
        displayName: "Player 1",
        email: "player1@example.com",
        phone: "0123456789",
        country: "Vietnam",
        seed: null,
        skillLevel: 5,
        status: "Confirmed",
        playerId: null,
      },
      {
        id: 2,
        displayName: "Player 2",
        email: "player2@example.com",
        phone: "0987654321",
        country: "Vietnam",
        seed: null,
        skillLevel: 6,
        status: "Confirmed",
        playerId: null,
      },
    ]);
  }),

  // POST /api/Tournaments/{id}/players
  http.post(`${BASE_URL}/Tournaments/:id/players`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ id: 1 }, { status: 200 });
  }),

  // DELETE /api/Tournaments/{tournamentId}/players
  http.delete(
    `${BASE_URL}/Tournaments/:tournamentId/players`,
    async ({ request }) => {
      const body = await request.json();
      return HttpResponse.json(
        {
          deletedCount: body.playerIds.length,
          deletedIds: body.playerIds,
          failed: [],
        },
        { status: 200 }
      );
    }
  ),

  // ==================== VENUES ====================

  // GET /api/Venues/search
  http.get(`${BASE_URL}/Venues/search`, ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get("q") || "";

    return HttpResponse.json([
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
    ]);
  }),
];
