import { PlusOutlined } from "@ant-design/icons";
import { useState, useEffect, useMemo, useCallback } from "react";
import { tournamentService, venueService } from "../../../services";
import StepForm from "../StepForm";
import { AddVenue } from "../modals";

const Step1General = (props) => {
  const [showAddVenue, setShowAddVenue] = useState(false);
  const [payoutTemplates, setPayoutTemplates] = useState([]);
  const [payoutPreview, setPayoutPreview] = useState(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [currentFormData, setCurrentFormData] = useState({});
  const [venueOptions, setVenueOptions] = useState([]);
  const [isSearchingVenues, setIsSearchingVenues] = useState(false);
  const [selectedVenueId, setSelectedVenueId] = useState(null);

  const handleAddVenue = () => {
    setShowAddVenue(true);
  };

  const handleVenueCancel = () => {
    setShowAddVenue(false);
  };

  const handleVenueOk = async (venueData) => {
    try {
      const result = await venueService.createVenue(venueData);
      console.log("New venue created:", result);

      // Add new venue to options and select it
      const newVenue = {
        id: result.id,
        name: venueData.venueName,
        address: venueData.address1,
        city: venueData.city,
        country: venueData.country,
      };

      setVenueOptions((prev) => [newVenue, ...prev]);
      setSelectedVenueId(result.id);

      // Update form data
      setCurrentFormData((prev) => ({
        ...prev,
        venue: venueData.venueName,
        venueId: result.id,
      }));

      setShowAddVenue(false);
    } catch (error) {
      console.error("Error creating venue:", error);
      // You can show error message here
    }
  };

  // Search venues function
  const handleVenueSearch = async (searchText) => {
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

      console.log("Raw venue search results:", venues);

      // Fix property mapping - backend returns lowercase, not uppercase
      const formattedVenues = venues.map((venue) => ({
        id: venue.id || venue.Id, // Handle both cases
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

      console.log("Formatted venues for autocomplete:", formattedVenues);
      setVenueOptions(formattedVenues);
    } catch (error) {
      console.error("Error searching venues:", error);
      setVenueOptions([]);
    } finally {
      setIsSearchingVenues(false);
    }
  };

  // Handle venue selection
  const handleVenueSelect = useCallback(
    (value, option) => {
      const selectedVenue = venueOptions.find((venue) => venue.name === value);
      if (selectedVenue) {
        setSelectedVenueId(selectedVenue.id);
        setCurrentFormData((prev) => ({
          ...prev,
          venue: value,
          venueId: selectedVenue.id,
        }));
      }
    },
    [venueOptions]
  );

  // Load payout templates when component mounts
  useEffect(() => {
    const loadPayoutTemplates = async () => {
      try {
        const templates = await tournamentService.getPayoutTemplates();
        setPayoutTemplates(templates);
      } catch (error) {
        console.error("Error loading payout templates:", error);
      }
    };

    loadPayoutTemplates();
  }, []);

  // Preview payout when fees or payout structure changes
  const previewPayoutCalculation = async (formData) => {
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
    } = formData;

    // For custom payout, we need totalPrize instead of entryFee
    if (payoutStructure === "custom") {
      const { totalPrize } = formData;
      if (!totalPrize || !estimatedBracketSize) {
        setPayoutPreview(null);
        return;
      }
    } else {
      if (!entryFee || !payoutStructure || !estimatedBracketSize) {
        setPayoutPreview(null);
        return;
      }
    }

    try {
      setIsLoadingPreview(true);
      const isCustomPayout = payoutStructure === "custom";
      const previewData = {
        players: parseInt(estimatedBracketSize),
        entryFee: parseFloat(entryFee) || 0,
        adminFee: parseFloat(adminFee) || 0,
        addedMoney: parseFloat(addedMoney) || 0,
        isCustom: isCustomPayout,
        totalPrizeMoneyCuston: isCustomPayout
          ? parseFloat(formData.totalPrize) || 0
          : 0,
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
  };

  const fields = useMemo(
    () => [
      {
        name: "name",
        label: "Name",
        type: "input",
        placeholder: "Enter tournament name",
        required: true,
        span: 24,
        rules: [
          { required: true, message: "Tournament name is required" },
          { max: 200, message: "Tournament name cannot exceed 200 characters" },
          { min: 3, message: "Tournament name must be at least 3 characters" },
          { whitespace: true, message: "Tournament name cannot be empty" },
        ],
      },
      {
        name: "startDate",
        label: "Start Date & Time",
        type: "datetime",
        placeholder: "Select start date and time",
        required: true,
        span: 12,
        showTime: {
          format: "HH:mm",
          minuteStep: 15,
          defaultValue: null,
        },
        format: "YYYY-MM-DD HH:mm",
        rules: [
          { required: true, message: "Start date is required" },
          {
            validator: (_, value) => {
              if (!value) return Promise.resolve();
              const now = new Date();
              if (value.valueOf() < now.valueOf()) {
                return Promise.reject(
                  new Error("Start date cannot be in the past")
                );
              }
              return Promise.resolve();
            },
          },
        ],
        disabledDate: (current) => {
          // Disable dates before today
          return current && current.valueOf() < Date.now() - 86400000; // 24 hours ago
        },
      },
      {
        name: "endDate",
        label: "End Date & Time",
        type: "datetime",
        placeholder: "Select end date and time",
        required: true,
        span: 12,
        showTime: {
          format: "HH:mm",
          minuteStep: 15,
          defaultValue: null,
        },
        format: "YYYY-MM-DD HH:mm",
        rules: [
          { required: true, message: "End date is required" },
          {
            validator: (_, value) => {
              if (!value || !currentFormData?.startDate)
                return Promise.resolve();
              if (value.valueOf() <= currentFormData.startDate.valueOf()) {
                return Promise.reject(
                  new Error("End date must be after start date")
                );
              }
              return Promise.resolve();
            },
          },
        ],
        disabledDate: (current) => {
          // Disable dates before start date
          const startDate = currentFormData?.startDate;
          if (!startDate) {
            return current && current.valueOf() < Date.now() - 86400000;
          }
          return current && current.valueOf() < startDate.valueOf();
        },
      },
      {
        name: "venue",
        label: "Venue",
        type: "autocomplete",
        placeholder: "Search venue by name",
        required: true,
        span: 20,
        onSearch: handleVenueSearch,
        onSelect: handleVenueSelect,
        dataSource: venueOptions,
        loading: isSearchingVenues,
      },
      {
        name: "addVenue",
        label: "",
        type: "button",
        buttonText: "Add Venue",
        buttonIcon: <PlusOutlined />,
        buttonProps: {
          type: "dashed",
          style: { width: "100%", marginTop: "32px" },
          onClick: handleAddVenue,
        },
        span: 4,
      },
      {
        name: "playerType",
        label: "Player Type",
        type: "select",
        placeholder: "Select player type",
        required: true,
        options: [
          { value: "individual", label: "Individual" },
          { value: "team", label: "Team" },
        ],
        span: 12,
        rules: [{ required: true, message: "Player type is required" }],
      },
      {
        name: "gameType",
        label: "Game Type",
        type: "select",
        placeholder: "Select game type",
        required: true,
        options: [
          { value: "8ball", label: "8 Ball" },
          { value: "9ball", label: "9 Ball" },
          { value: "10ball", label: "10 Ball" },
          { value: "straight", label: "Straight Pool" },
        ],
        span: 12,
        rules: [{ required: true, message: "Game type is required" }],
      },
      {
        name: "tournamentType",
        label: "Tournament Type",
        type: "select",
        placeholder: "Select tournament type",
        required: true,
        options: [
          { value: "single_elimination", label: "Single Elimination" },
          { value: "double_elimination", label: "Double Elimination" },
          { value: "round_robin", label: "Round Robin" },
          { value: "swiss", label: "Swiss System" },
        ],
        span: 24,
        rules: [{ required: true, message: "Tournament type is required" }],
      },
      {
        name: "enableOnlineRegistration",
        label: "Enable online registration",
        type: "radio",
        defaultValue: "yes",
        options: [
          { value: "yes", label: "Yes" },
          { value: "no", label: "No" },
        ],
        span: 12,
      },
      {
        name: "enableOnlinePayment",
        label: "Enable online payment",
        type: "radio",
        defaultValue: "yes",
        options: [
          { value: "yes", label: "Yes" },
          { value: "no", label: "No" },
        ],
        span: 12,
      },
      {
        name: "winnersRaceTo",
        label: "Winners race to",
        type: "select",
        placeholder: "Select race number",
        required: true,
        options: [
          { value: "3", label: "Race to 3" },
          { value: "5", label: "Race to 5" },
          { value: "7", label: "Race to 7" },
          { value: "9", label: "Race to 9" },
          { value: "11", label: "Race to 11" },
        ],
        span: 8,
        rules: [{ required: true, message: "Winners race to is required" }],
      },
      {
        name: "losersRaceTo",
        label: "Losers race to",
        type: "select",
        placeholder: "Select race number",
        required: true,
        options: [
          { value: "3", label: "Race to 3" },
          { value: "5", label: "Race to 5" },
          { value: "7", label: "Race to 7" },
          { value: "9", label: "Race to 9" },
          { value: "11", label: "Race to 11" },
        ],
        span: 8,
        rules: [{ required: true, message: "Losers race to is required" }],
      },
      {
        name: "finalsRaceTo",
        label: "Finals Race To",
        type: "select",
        placeholder: "Select race number",
        required: true,
        options: [
          { value: "5", label: "Race to 5" },
          { value: "7", label: "Race to 7" },
          { value: "9", label: "Race to 9" },
          { value: "11", label: "Race to 11" },
          { value: "13", label: "Race to 13" },
        ],
        span: 8,
        rules: [{ required: true, message: "Finals race to is required" }],
      },
      {
        name: "estimatedBracketSize",
        label: "Estimated Bracket Size (Free plan)",
        type: "select",
        placeholder: "Select bracket size",
        required: true,
        options: [
          { value: "8", label: "8 players" },
          { value: "16", label: "16 players" },
          { value: "32", label: "32 players" },
          { value: "64", label: "64 players" },
          { value: "128", label: "128 players" },
        ],
        span: 12,
        rules: [{ required: true, message: "Bracket size is required" }],
      },
      {
        name: "rules",
        label: "Rules",
        type: "select",
        placeholder: "Select rules",
        options: [
          { value: "wpa", label: "WPA Rules" },
          { value: "bca", label: "BCA Rules" },
          { value: "custom", label: "Custom Rules" },
        ],
        span: 12,
      },
      {
        name: "breakFormat",
        label: "Break Format",
        type: "select",
        placeholder: "Select break format",
        required: true,
        defaultValue: "WinnerBreak",
        options: [
          { value: "WinnerBreak", label: "Winner Break" },
          { value: "AlternateBreak", label: "Alternate Break" },
        ],
        span: 12,
      },
      {
        name: "entryFee",
        label: "Entry Fee",
        type: "number",
        placeholder: "Enter entry fee",
        required: currentFormData?.payoutStructure !== "custom",
        span: 8,
        min: 0,
        max: 999999.99,
        prefix: "$",
        precision: 2,
        rules: [
          {
            validator: (_, value) => {
              const isCustomPayout =
                currentFormData?.payoutStructure === "custom";
              if (
                !isCustomPayout &&
                (value === null || value === undefined || value === "")
              ) {
                return Promise.reject(
                  new Error("Entry fee is required for template payout")
                );
              }
              if (
                value !== null &&
                value !== undefined &&
                value !== "" &&
                (value < 0 || value > 999999.99)
              ) {
                return Promise.reject(
                  new Error("Entry fee must be between $0 and $999,999.99")
                );
              }
              return Promise.resolve();
            },
          },
        ],
      },
      {
        name: "adminFee",
        label: "Admin Fee",
        type: "number",
        placeholder: "Enter admin fee",
        span: 8,
        min: 0,
        max: 999999.99,
        prefix: "$",
        precision: 2,
        rules: [
          {
            validator: (_, value) => {
              if (
                value !== null &&
                value !== undefined &&
                value !== "" &&
                (value < 0 || value > 999999.99)
              ) {
                return Promise.reject(
                  new Error("Admin fee must be between $0 and $999,999.99")
                );
              }
              return Promise.resolve();
            },
          },
        ],
      },
      {
        name: "addedMoney",
        label: "Added Money",
        type: "number",
        placeholder: "Enter added money",
        span: 8,
        min: 0,
        max: 999999.99,
        prefix: "$",
        precision: 2,
        rules: [
          {
            validator: (_, value) => {
              if (
                value !== null &&
                value !== undefined &&
                value !== "" &&
                (value < 0 || value > 999999.99)
              ) {
                return Promise.reject(
                  new Error("Added money must be between $0 and $999,999.99")
                );
              }
              return Promise.resolve();
            },
          },
        ],
      },
      {
        name: "payoutStructure",
        label: "Payout Structure",
        type: "select",
        placeholder: "Select payout structure",
        required: true,
        span: 12,
        options:
          payoutTemplates.length > 0
            ? [
                ...payoutTemplates.map((template) => ({
                  value: template.id,
                  label: template.name,
                })),
                { value: "custom", label: "Custom" },
              ]
            : [{ value: "custom", label: "Custom" }],
      },
      {
        name: "totalPrize",
        label: "Total Prize",
        type: "number",
        placeholder: "Enter total prize amount",
        span: 12,
        min: 0,
        prefix: "$",
        precision: 2,
        style: {
          display:
            currentFormData?.payoutStructure === "custom" ? "block" : "none",
        },
      },
      {
        name: "payoutPreview",
        label: "",
        type: "custom",
        span: 24,
        render: () => (
          <div
            style={{
              marginTop: 16,
              padding: 16,
              background: "#f5f5f5",
              borderRadius: 8,
            }}
          >
            <h4 style={{ marginTop: 0 }}>Payout Preview</h4>
            {isLoadingPreview ? (
              <div>Loading payout preview...</div>
            ) : payoutPreview ? (
              <div>
                <p>
                  <strong>Total Prize Pool:</strong> ${payoutPreview.total || 0}
                </p>
                <p>
                  <strong>Players:</strong> {payoutPreview.players || 0}
                </p>
                <p>
                  <strong>Entry Fee × Players:</strong> $
                  {(currentFormData?.entryFee || 0) *
                    (payoutPreview.players || 0)}
                </p>
                <p>
                  <strong>Added Money:</strong> $
                  {currentFormData?.addedMoney || 0}
                </p>
                <p>
                  <strong>Admin Fee:</strong> -${currentFormData?.adminFee || 0}
                </p>
                {payoutPreview.breakdown &&
                  payoutPreview.breakdown.length > 0 && (
                    <div>
                      <h5>Payout Distribution:</h5>
                      <ul>
                        {payoutPreview.breakdown.map((payout, index) => (
                          <li key={index}>
                            Rank {payout.rank}: ${payout.amount} (
                            {payout.percent}%)
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            ) : (
              <div style={{ color: "#666" }}>
                <p>
                  Fill in Entry Fee, Payout Structure, and Estimated Bracket
                  Size to see payout preview.
                </p>
              </div>
            )}
          </div>
        ),
      },
    ],
    [
      payoutTemplates,
      isLoadingPreview,
      payoutPreview,
      currentFormData,
      venueOptions,
      isSearchingVenues,
      handleVenueSelect,
      selectedVenueId,
    ]
  );

  // Handle form data changes for real-time preview
  const handleFormDataChange = (newFormData) => {
    setCurrentFormData(newFormData);

    // Validate end date is after start date
    if (newFormData.startDate && newFormData.endDate) {
      if (newFormData.endDate.valueOf() <= newFormData.startDate.valueOf()) {
        console.warn("End date must be after start date");
        // You can show a warning message here
      }
    }

    // Only trigger preview if we have ALL required fields with valid values
    const { entryFee, payoutStructure, estimatedBracketSize, totalPrize } =
      newFormData;

    // Check if all required fields have meaningful values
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

    if (hasRequiredFields) {
      previewPayoutCalculation(newFormData);
    } else {
      setPayoutPreview(null);
    }
  };

  // Custom handleNext để trigger payout preview
  const handleNext = async (stepFormData) => {
    // Include selected venue ID in form data
    const dataWithVenueId = {
      ...stepFormData,
      venueId: selectedVenueId,
    };

    await previewPayoutCalculation(dataWithVenueId);
    if (props.onNext) {
      props.onNext(dataWithVenueId);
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
        isLoading={props.isLoading}
      />

      <AddVenue
        visible={showAddVenue}
        onCancel={handleVenueCancel}
        onOk={handleVenueOk}
      />
    </>
  );
};

export default Step1General;
