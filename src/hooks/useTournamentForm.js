import { useState, useCallback } from "react";
import { usePayoutPreview } from "./usePayoutPreview";
import { useVenueManagement } from "./useVenueManagement";

export const useTournamentForm = () => {
  const [currentFormData, setCurrentFormData] = useState({});

  const { calculatePreview, ...payoutState } = usePayoutPreview();
  const venueState = useVenueManagement();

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
