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
  } = useTournamentForm();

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
    // Ensure rules has a default value if not selected
    const dataWithDefaults = {
      ...stepFormData,
      venueId: selectedVenueId,
      rules: stepFormData.rules || "wpa", // Default to WPA if not set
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
