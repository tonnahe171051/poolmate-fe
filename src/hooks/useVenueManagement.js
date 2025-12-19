import { useState, useCallback } from "react";
import { venueService } from "../services";

export const useVenueManagement = () => {
  const [venueOptions, setVenueOptions] = useState([]);
  const [isSearchingVenues, setIsSearchingVenues] = useState(false);
  const [selectedVenueId, setSelectedVenueId] = useState(null);
  const [selectedVenueName, setSelectedVenueName] = useState(null);
  const [showAddVenue, setShowAddVenue] = useState(false);

  const handleVenueSearch = useCallback(async (searchText) => {
    if (!searchText || searchText.length < 2) {
      setVenueOptions([]);
      return;
    }

    try {
      setIsSearchingVenues(true);
      const venues = await venueService.searchVenues({
        query: searchText,
        take: 10,
      });

      const formattedVenues = venues.map((venue) => ({
        id: venue.id || venue.Id,
        name: venue.name || venue.Name,
        address: venue.address || venue.Address,
        city: venue.city || venue.City,
        country: venue.country || venue.Country,
        value: venue.name || venue.Name,
        label: venue.name || venue.Name,
        title: `${venue.name || venue.Name} - ${
          venue.address || venue.Address
        }, ${venue.city || venue.City}, ${venue.country || venue.Country}`,
      }));

      setVenueOptions(formattedVenues);
    } catch (error) {
      console.error("Error searching venues:", error);
      setVenueOptions([]);
    } finally {
      setIsSearchingVenues(false);
    }
  }, []);

  const handleVenueSelect = useCallback(
    (value, option) => {
      const selectedVenue = venueOptions.find((venue) => venue.name === value);
      if (selectedVenue) {
        setSelectedVenueId(selectedVenue.id);
        setSelectedVenueName(selectedVenue.name);
        return {
          venue: value,
          venueId: selectedVenue.id,
        };
      }
      return {};
    },
    [venueOptions]
  );

  /**
   * Clear venue selection
   * @returns {Object} Empty venue data
   */
  const handleVenueClear = useCallback(() => {
    setSelectedVenueId(null);
    setSelectedVenueName(null);
    return {
      venueId: null,
      venue: null,
    };
  }, []);

  /**
   * Initialize venue from existing data (for edit mode)
   * @param {number} venueId - Venue ID
   * @param {string} venueName - Venue name
   */
  const initializeVenue = useCallback((venueId, venueName) => {
    if (venueId && venueName) {
      setSelectedVenueId(venueId);
      setSelectedVenueName(venueName);
    }
  }, []);

  const handleAddVenue = useCallback(() => {
    setShowAddVenue(true);
  }, []);

  const handleVenueCancel = useCallback(() => {
    setShowAddVenue(false);
  }, []);

  const handleVenueOk = useCallback(async (venueData) => {
    try {
      const result = await venueService.createVenue(venueData);

      const newVenue = {
        id: result.id,
        name: venueData.venueName,
        address: venueData.address1,
        city: venueData.city,
        country: venueData.country,
      };

      setVenueOptions((prev) => [newVenue, ...prev]);
      setSelectedVenueId(result.id);
      setSelectedVenueName(venueData.venueName);
      setShowAddVenue(false);

      return {
        venue: venueData.venueName,
        venueId: result.id,
      };
    } catch (error) {
      console.error("Error creating venue:", error);
      throw error;
    }
  }, []);

  return {
    venueOptions,
    isSearchingVenues,
    selectedVenueId,
    selectedVenueName,
    showAddVenue,
    handleVenueSearch,
    handleVenueSelect,
    handleVenueClear,
    initializeVenue,
    handleAddVenue,
    handleVenueCancel,
    handleVenueOk,
  };
};
