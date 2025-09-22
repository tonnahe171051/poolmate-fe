import React from "react";
import StepForm from "../StepForm";

const Step1General = (props) => {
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
      span: 24,
    },
    {
      name: "associateWithEvent",
      label: "Associate with event",
      type: "select",
      placeholder: "Select event",
      options: [
        { value: "event1", label: "Event 1" },
        { value: "event2", label: "Event 2" },
      ],
      span: 12,
    },
    {
      name: "associateWithTour",
      label: "Associate with tour",
      type: "select",
      placeholder: "Select tour",
      options: [
        { value: "tour1", label: "Tour 1" },
        { value: "tour2", label: "Tour 2" },
      ],
      span: 12,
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
      ],
      span: 12,
    },
  ];

  return (
    <StepForm title="STEP 1" fields={fields} layout="horizontal" {...props} />
  );
};

export default Step1General;
