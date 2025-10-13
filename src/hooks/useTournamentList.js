import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import tournamentService from "../services/tournamentService";

export const useTournamentList = () => {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({
    searchName: null,
    status: null,
    pageIndex: 1,
    pageSize: 10,
  });

  // Fetch my tournaments
  const {
    data: tournamentsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["myTournaments", filters],
    queryFn: () =>
      tournamentService.getMyTournaments(
        filters.searchName,
        filters.status,
        filters.pageIndex,
        filters.pageSize
      ),
    keepPreviousData: true,
    staleTime: 30000, // 30 seconds
  });

  // Delete tournament mutation
  const deleteMutation = useMutation({
    mutationFn: (tournamentId) =>
      tournamentService.deleteTournament(tournamentId),
    onSuccess: () => {
      message.success("Tournament deleted successfully!");
      queryClient.invalidateQueries(["myTournaments"]);
      refetch();
    },
    onError: (error) => {
      console.error("Error deleting tournament:", error);
      message.error("Failed to delete tournament. Please try again.");
    },
  });

  // Update filters
  const updateFilters = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  // Handle pagination
  const handlePageChange = (page, pageSize) => {
    updateFilters({ pageIndex: page, pageSize });
  };

  // Handle search
  const handleSearch = (searchName) => {
    updateFilters({ searchName, pageIndex: 1 });
  };

  // Handle status filter
  const handleStatusFilter = (status) => {
    updateFilters({ status, pageIndex: 1 });
  };

  // Handle delete
  const handleDelete = (tournamentId) => {
    deleteMutation.mutate(tournamentId);
  };

  return {
    tournaments: tournamentsData?.items || [],
    totalRecords: tournamentsData?.totalRecords || 0,
    currentPage: tournamentsData?.pageIndex || 1,
    pageSize: tournamentsData?.pageSize || 10,
    totalPages: tournamentsData?.totalPages || 1,
    isLoading,
    error,
    filters,
    handleSearch,
    handleStatusFilter,
    handlePageChange,
    handleDelete,
    refetch,
    isDeleting: deleteMutation.isLoading,
  };
};
