import { useMemo } from "react";
import { usePayoutTemplates } from "../../../hooks/queries/useTournamentQueries";
import { useTournamentForm } from "../../../hooks/useTournamentForm";
import { AddVenue } from "../modals";
import { createTournamentFields } from "../sections/TournamentFormFields";
import StepForm from "../StepForm";

const Step1General = (props) => {
  const { data: payoutTemplates = [], isLoading: isLoadingTemplates } =
    usePayoutTemplates();

  const {
    currentFormData,
    handleFormDataChange,
    handleVenueUpdate,
    payoutPreview,
    isLoadingPreview,
    venueOptions,
    isSearchingVenues,
    selectedVenueId,
    showAddVenue,
    handleVenueSearch,
    handleVenueSelect,
    handleAddVenue,
    handleVenueCancel,
    handleVenueOk,
    calculatePreview,
  } = useTournamentForm(props.data); // Pass initial data here

  const fields = useMemo(
    () =>
      createTournamentFields({
        currentFormData,
        payoutTemplates,
        isLoadingPreview,
        payoutPreview,
        venueOptions,
        isSearchingVenues,
        handleVenueSearch,
        handleVenueSelect: (value, option) => {
          const venueData = handleVenueSelect(value, option);
          const updatedFormData = handleVenueUpdate(venueData);
          return updatedFormData;
        },
        handleAddVenue,
      }),
    [
      currentFormData,
      payoutTemplates,
      isLoadingPreview,
      payoutPreview,
      venueOptions,
      isSearchingVenues,
      handleVenueSearch,
      handleVenueSelect,
      handleVenueUpdate,
      handleAddVenue,
    ]
  );

  /**
   * Prepare step 1 data with all defaults and cleanup
   * @param {Object} formData - Raw form data
   * @param {number} venueId - Selected venue ID
   * @returns {Object} Cleaned data with defaults
   */
  const prepareStep1Data = (formData, venueId) => {
    const isMultiStage = formData.stageType === "multi";

    return {
      ...formData,

      // Venue
      venueId: venueId || formData.venueId,

      // Rules
      rules: formData.rules || "wpa",

      // Multi-stage
      isMultiStage,
      stageType: isMultiStage ? "multi" : "single",

      // Stage 1 type: for multi-stage default to double elimination (use option key)
      stage1Type: isMultiStage ? "doubleelimination" : formData.stage1Type || "singleelimination",

      // Stage 1 ordering
      stage1Ordering: formData.stage1Ordering || "random",

      // Stage 2 settings (only if multi-stage)
      advanceToStage2Count: isMultiStage ? formData.advanceToStage2Count : null,
      stage2Ordering: isMultiStage ? formData.stage2Ordering || "random" : null,
    };
  };

  const handleNext = async (stepFormData) => {
    // Build clean data with all defaults applied
    const cleanData = prepareStep1Data(stepFormData, selectedVenueId);

    // Calculate preview
    await calculatePreview(cleanData);

    // Pass to wizard
    if (props.onNext) {
      props.onNext(cleanData);
    }
  };

  const handleVenueOkWrapper = async (venueData) => {
    try {
      const venueUpdate = await handleVenueOk(venueData);
      handleVenueUpdate(venueUpdate);
    } catch (error) {
      console.error("Error creating venue:", error);
    }
  };

  return (
    <>
      <StepForm
        title="STEP 1"
        fields={fields}
        layout="horizontal"
        {...props}
        onNext={handleNext}
        onChange={handleFormDataChange}
        isLoading={props.isLoading || isLoadingTemplates}
      />

      <AddVenue
        visible={showAddVenue}
        onCancel={handleVenueCancel}
        onOk={handleVenueOkWrapper}
      />
    </>
  );
};

export default Step1General;
