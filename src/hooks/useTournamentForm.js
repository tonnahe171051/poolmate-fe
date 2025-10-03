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

      // Validate end date is after start date
      if (newFormData.startDate && newFormData.endDate) {
        if (newFormData.endDate.valueOf() <= newFormData.startDate.valueOf()) {
          console.warn("End date must be after start date");
        }
      }

      // Trigger payout preview calculation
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
    ...payoutState,
    ...venueState,
  };
};
