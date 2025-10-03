import { PlusOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { tournamentService } from "../../../services";
import StepForm from "../StepForm";
import { AddVenue } from "../modals";

const Step1General = (props) => {
  const [showAddVenue, setShowAddVenue] = useState(false);
  const [payoutTemplates, setPayoutTemplates] = useState([]);
  const [payoutPreview, setPayoutPreview] = useState(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [currentFormData, setCurrentFormData] = useState({});

  const handleAddVenue = () => {
    setShowAddVenue(true);
  };

  const handleVenueCancel = () => {
    setShowAddVenue(false);
  };

  const handleVenueOk = (venueData) => {
    setShowAddVenue(false);
  };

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

    if (!entryFee || !payoutStructure || !estimatedBracketSize) {
      setPayoutPreview(null);
      return; // Cần đủ thông tin để tính toán
    }

    try {
      setIsLoadingPreview(true);
      const previewData = {
        players: parseInt(estimatedBracketSize),
        entryFee: parseFloat(entryFee) || 0,
        adminFee: parseFloat(adminFee) || 0,
        addedMoney: parseFloat(addedMoney) || 0,
        isCustom: false,
        totalPrizeMoneyCuston: 0,
        payoutTemplateId: parseInt(payoutStructure),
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
        span: 12,
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        placeholder: "Enter description",
        span: 12,
      },
      {
        name: "startDate",
        label: "Start Date",
        type: "date",
        placeholder: "Select start date",
        required: true,
        span: 12,
      },
      {
        name: "endDate",
        label: "End Date",
        type: "date",
        placeholder: "Select end date",
        required: true,
        span: 12,
      },
      {
        name: "venue",
        label: "Venue",
        type: "input",
        placeholder: "Enter venue",
        required: true,
        span: 20,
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
        options: [
          { value: "individual", label: "Individual" },
          { value: "team", label: "Team" },
        ],
        span: 12,
      },
      {
        name: "gameType",
        label: "Game Type",
        type: "select",
        placeholder: "Select game type",
        options: [
          { value: "8ball", label: "8 Ball" },
          { value: "9ball", label: "9 Ball" },
          { value: "10ball", label: "10 Ball" },
          { value: "straight", label: "Straight Pool" },
        ],
        span: 12,
      },
      {
        name: "tournamentType",
        label: "Tournament Type",
        type: "select",
        placeholder: "Select tournament type",
        options: [
          { value: "single_elimination", label: "Single Elimination" },
          { value: "double_elimination", label: "Double Elimination" },
          { value: "round_robin", label: "Round Robin" },
          { value: "swiss", label: "Swiss System" },
        ],
        span: 24,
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
        options: [
          { value: "3", label: "Race to 3" },
          { value: "5", label: "Race to 5" },
          { value: "7", label: "Race to 7" },
          { value: "9", label: "Race to 9" },
          { value: "11", label: "Race to 11" },
        ],
        span: 8,
      },
      {
        name: "losersRaceTo",
        label: "Losers race to",
        type: "select",
        placeholder: "Select race number",
        options: [
          { value: "3", label: "Race to 3" },
          { value: "5", label: "Race to 5" },
          { value: "7", label: "Race to 7" },
          { value: "9", label: "Race to 9" },
          { value: "11", label: "Race to 11" },
        ],
        span: 8,
      },
      {
        name: "finalsRaceTo",
        label: "Finals Race To",
        type: "select",
        placeholder: "Select race number",
        options: [
          { value: "5", label: "Race to 5" },
          { value: "7", label: "Race to 7" },
          { value: "9", label: "Race to 9" },
          { value: "11", label: "Race to 11" },
          { value: "13", label: "Race to 13" },
        ],
        span: 8,
      },
      {
        name: "estimatedBracketSize",
        label: "Estimated Bracket Size (Free plan)",
        type: "select",
        placeholder: "Select bracket size",
        options: [
          { value: "8", label: "8 players" },
          { value: "16", label: "16 players" },
          { value: "32", label: "32 players" },
          { value: "64", label: "64 players" },
          { value: "128", label: "128 players" },
        ],
        span: 12,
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
        name: "entryFee",
        label: "Entry Fee",
        type: "number",
        placeholder: "Enter entry fee",
        required: true,
        span: 8,
        min: 0,
        prefix: "$",
        precision: 2,
      },
      {
        name: "adminFee",
        label: "Admin Fee",
        type: "number",
        placeholder: "Enter admin fee",
        span: 8,
        min: 0,
        prefix: "$",
        precision: 2,
      },
      {
        name: "addedMoney",
        label: "Added Money",
        type: "number",
        placeholder: "Enter added money",
        span: 8,
        min: 0,
        prefix: "$",
        precision: 2,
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
            ? payoutTemplates.map((template) => ({
                value: template.id,
                label: template.name,
              }))
            : [],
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
    [payoutTemplates, isLoadingPreview, payoutPreview, currentFormData]
  );

  // Handle form data changes for real-time preview
  const handleFormDataChange = (newFormData) => {
    setCurrentFormData(newFormData);

    // Only trigger preview if we have ALL required fields with valid values
    const { entryFee, payoutStructure, estimatedBracketSize } = newFormData;

    // Check if all required fields have meaningful values (not undefined, null, empty string, or 0)
    if (
      entryFee &&
      payoutStructure &&
      estimatedBracketSize &&
      entryFee !== "" &&
      payoutStructure !== "" &&
      estimatedBracketSize !== ""
    ) {
      previewPayoutCalculation(newFormData);
    } else {
      setPayoutPreview(null);
    }
  };

  // Custom handleNext để trigger payout preview
  const handleNext = async (stepFormData) => {
    await previewPayoutCalculation(stepFormData);
    if (props.onNext) {
      props.onNext(stepFormData);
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
