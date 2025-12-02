import { useQuery } from "@tanstack/react-query";
import { venueService, tournamentService } from "../../services";

export const usePayoutTemplates = () => {
  return useQuery({
    queryKey: ["payout-templates"],
    queryFn: () => tournamentService.getPayoutTemplates(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    onError: (error) => {
      console.error("Error loading payout templates:", error);
    },
  });
};

export const useVenueSearch = (searchText) => {
  return useQuery({
    queryKey: ["venues", searchText],
    queryFn: () => venueService.searchVenues({ query: searchText, take: 10 }),
    enabled: !!searchText && searchText.length >= 2,
    staleTime: 30 * 1000, // 30 seconds
    onError: (error) => {
      console.error("Error searching venues:", error);
    },
  });
};

// Export useTournamentDetail from its own file
export { default as useTournamentDetail } from "./useTournamentDetail";
