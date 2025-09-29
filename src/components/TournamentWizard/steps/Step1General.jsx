import { PlusOutlined } from "@ant-design/icons";
import { useState } from "react";
import StepForm from "../StepForm";
import { AddVenue } from "../modals";

const Step1General = (props) => {
  const [showAddVenue, setShowAddVenue] = useState(false);

  const handleAddVenue = () => {
    setShowAddVenue(true);
  };

  const handleVenueCancel = () => {
    setShowAddVenue(false);
  };

  const handleVenueOk = (venueData) => {
    console.log("Venue data:", venueData);
    setShowAddVenue(false);
  };

  const fields = [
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
  ];

  // Debug props
  console.log("Step1General props:", props);

  return (
    <>
      <StepForm title="STEP 1" fields={fields} layout="horizontal" {...props} />
      <AddVenue
        visible={showAddVenue}
        onCancel={handleVenueCancel}
        onOk={handleVenueOk}
      />
    </>
  );
};

export default Step1General;
