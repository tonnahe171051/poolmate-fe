import { useState, useCallback, useEffect } from "react";
import { usePayoutPreview } from "./usePayoutPreview";
import { useVenueManagement } from "./useVenueManagement";

export const useTournamentForm = (initialFormData = {}) => {
  const [currentFormData, setCurrentFormData] = useState(initialFormData);

  const { calculatePreview, ...payoutState } = usePayoutPreview();
  const venueManagement = useVenueManagement();

  // Sync currentFormData when initialFormData changes (e.g., after update/create)
  useEffect(() => {
    setCurrentFormData(initialFormData);
  }, [initialFormData]);

  // Re-initialize venue when initialFormData changes
  useEffect(() => {
    if (initialFormData?.venueId && initialFormData?.venue) {
      venueManagement.initializeVenue(
        initialFormData.venueId,
        initialFormData.venue
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFormData?.venueId, initialFormData?.venue]); // Re-run when venue data changes

  const handleFormDataChange = useCallback(
    (newFormData) => {
      setCurrentFormData(newFormData);
      calculatePreview(newFormData);
    },
    [calculatePreview]
  );

  /**
   * Handle venue change with proper state sync
   * @param {number} venueId - Selected venue ID
   * @param {Object} option - Venue option object
   * @returns {Object} Updated form data
   */
  const handleVenueChange = useCallback(
    (venueId, option) => {
      const venueData = venueManagement.handleVenueSelect(venueId, option);
      const updatedFormData = {
        ...currentFormData,
        ...venueData,
      };
      setCurrentFormData(updatedFormData);
      return updatedFormData;
    },
    [currentFormData, venueManagement]
  );

  const handleVenueUpdate = useCallback(
    (venueData) => {
      const updatedFormData = { ...currentFormData, ...venueData };
      setCurrentFormData(updatedFormData);
      return updatedFormData;
    },
    [currentFormData]
  );

  return {
    currentFormData,
    handleFormDataChange,
    handleVenueChange,
    handleVenueUpdate,
    calculatePreview,
    ...payoutState,
    ...venueManagement,
  };
};
