import { useState, useCallback } from "react";
import { tournamentService } from "../services";

export const usePayoutPreview = () => {
  const [payoutPreview, setPayoutPreview] = useState(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  const calculatePreview = useCallback(async (formData) => {
    if (!formData || typeof formData !== "object") {
      setPayoutPreview(null);
      return;
    }

    const {
      entryFee,
      adminFee,
      addedMoney,
      payoutStructure,
      estimatedBracketSize,
      totalPrize,
    } = formData;

    // Validation logic
    const isCustomPayout = payoutStructure === "custom";
    const hasRequiredFields = isCustomPayout
      ? totalPrize &&
        estimatedBracketSize &&
        totalPrize !== "" &&
        estimatedBracketSize !== ""
      : entryFee &&
        payoutStructure &&
        estimatedBracketSize &&
        entryFee !== "" &&
        payoutStructure !== "" &&
        estimatedBracketSize !== "";

    if (!hasRequiredFields) {
      setPayoutPreview(null);
      return;
    }

    try {
      setIsLoadingPreview(true);
      const previewData = {
        players: parseInt(estimatedBracketSize),
        entryFee: parseFloat(entryFee) || 0,
        adminFee: parseFloat(adminFee) || 0,
        addedMoney: parseFloat(addedMoney) || 0,
        isCustom: isCustomPayout,
        totalPrizeMoneyCuston: isCustomPayout ? parseFloat(totalPrize) || 0 : 0,
        payoutTemplateId: isCustomPayout ? 0 : parseInt(payoutStructure),
      };

      const preview = await tournamentService.previewPayout(previewData);
      console.log("Payout preview calculated:", preview);
      setPayoutPreview(preview);
    } catch (error) {
      console.error("Error previewing payout:", error);
      setPayoutPreview(null);
    } finally {
      setIsLoadingPreview(false);
    }
  }, []);

  return {
    payoutPreview,
    isLoadingPreview,
    calculatePreview,
  };
};
