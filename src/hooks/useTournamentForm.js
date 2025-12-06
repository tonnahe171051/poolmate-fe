import { useState, useCallback, useEffect } from "react";
import { usePayoutPreview } from "./usePayoutPreview";
import { useVenueManagement } from "./useVenueManagement";

export const useTournamentForm = (initialFormData = {}) => {
  const [currentFormData, setCurrentFormData] = useState(initialFormData);

  const { calculatePreview, ...payoutState } = usePayoutPreview();
  const venueState = useVenueManagement();

  // FIX 1: Initialize venue when component mounts with existing data
  useEffect(() => {
    if (initialFormData?.venue && initialFormData?.venueId) {
      venueState.handleVenueSelect(initialFormData.venueId, {
        title: initialFormData.venue,
        id: initialFormData.venueId,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFormData?.venue, initialFormData?.venueId]);

  const handleFormDataChange = useCallback(
    (newFormData) => {
      setCurrentFormData(newFormData);
      calculatePreview(newFormData);
    },
    [calculatePreview]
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
    handleVenueUpdate,
    calculatePreview,
    ...payoutState,
    ...venueState,
  };
};
