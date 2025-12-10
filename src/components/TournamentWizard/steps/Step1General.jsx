import { useMemo, useEffect } from "react";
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

  // Auto-set stage2Ordering to "random" when stage 2 fields appear
  useEffect(() => {
    if (
      currentFormData?.stageType === "multi" &&
      currentFormData?.advanceToStage2Count &&
      !currentFormData?.stage2Ordering
    ) {
      handleFormDataChange({
        ...currentFormData,
        stage2Ordering: "random",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentFormData?.stageType,
    currentFormData?.advanceToStage2Count,
    currentFormData?.stage2Ordering,
  ]);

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

  const handleNext = async (stepFormData) => {
    // Determine stage type from form data or backend data
    const isMultiStage =
      stepFormData.stageType === "multi" || stepFormData.isMultiStage === true;

    // Ensure rules has a default value if not selected
    const dataWithDefaults = {
      ...stepFormData,
      venueId: selectedVenueId || stepFormData.venueId, // FIX 1: Preserve venueId
      rules: stepFormData.rules || "wpa",

      // Handle multi-stage vs single-stage logic
      isMultiStage: isMultiStage,
      stageType: isMultiStage ? "multi" : "single",

      // For single-stage: Clear stage2 fields
      advanceToStage2Count: isMultiStage
        ? stepFormData.advanceToStage2Count
        : undefined,
      stage2Ordering: isMultiStage
        ? stepFormData.stage2Ordering || "random"
        : undefined,

      // Ensure stage1Ordering has default
      stage1Ordering:
        stepFormData.stage1Ordering || stepFormData.bracketOrdering || "random",
    };

    await calculatePreview(dataWithDefaults);

    if (props.onNext) {
      props.onNext(dataWithDefaults);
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
