import React from 'react';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../helpers/test-utils';
import { server } from '../mocks/server';
import { rest } from 'msw';

// Mock component đơn giản cho Tournament List
const TournamentList = () => {
  const [tournaments, setTournaments] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const response = await fetch(
          "https://localhost:7127/api/Tournaments/my-tournaments"
        );
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setTournaments(data.items || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  if (loading) return <div>Loading tournaments...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>My Tournaments</h1>
      {tournaments.length === 0 ? (
        <p>Không có giải đấu nào</p>
      ) : (
        <ul>
          {tournaments.map((tournament) => (
            <li key={tournament.id}>
              <h3>{tournament.name}</h3>
              <p>Status: {tournament.status}</p>
              <p>Players: {tournament.totalPlayers}</p>
              <p>Game: {tournament.gameType}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

describe("TournamentList Integration Test", () => {
  test("hiển thị danh sách tournaments từ API", async () => {
    // Render component với providers
    renderWithProviders(<TournamentList />);

    // Kiểm tra loading state
    expect(screen.getByText("Loading tournaments...")).toBeInTheDocument();

    // Đợi data load và kiểm tra kết quả
    await waitFor(() => {
      expect(screen.getByText("My Tournaments")).toBeInTheDocument();
    });

    // Kiểm tra tournaments được hiển thị (data từ mock handlers)
    expect(screen.getByText("My Tournament 1")).toBeInTheDocument();
    expect(screen.getByText("My Tournament 2")).toBeInTheDocument();
    expect(screen.getByText("Status: Upcoming")).toBeInTheDocument();
    expect(screen.getByText("Players: 8")).toBeInTheDocument();
  });

  test("hiển thị error khi API fails", async () => {
    // Override handler để trả về error
    server.use(
      rest.get("https://localhost:7127/api/Tournaments/my-tournaments", (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ message: "Server error" }));
      })
    );

    renderWithProviders(<TournamentList />);

    // Đợi error được hiển thị
    await waitFor(() => {
      expect(screen.getByText(/error.*failed to fetch/i)).toBeInTheDocument();
    });

    // Không có tournaments được hiển thị
    expect(screen.queryByText("My Tournament 1")).not.toBeInTheDocument();
  });

  test("hiển thị empty state khi không có tournaments", async () => {
    // Override handler để trả về empty list
    server.use(
      rest.get("https://localhost:7127/api/Tournaments/my-tournaments", (req, res, ctx) => {
        return res(ctx.json({
          items: [],
          totalRecords: 0,
          pageIndex: 1,
          pageSize: 10,
        }));
      })
    );

    renderWithProviders(<TournamentList />);

    await waitFor(() => {
      expect(screen.getByText("Không có giải đấu nào")).toBeInTheDocument();
    });
  });
});
