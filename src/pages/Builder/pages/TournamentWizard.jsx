import { useLocation, useParams } from "react-router-dom";
import StepWizard from "../../../components/TournamentWizard/StepWizard";
import Step1General from "../../../components/TournamentWizard/steps/Step1General";
import Step2AddPlayer from "../../../components/TournamentWizard/steps/Step2AddPlayer";
import Step3General from "../../../components/TournamentWizard/steps/Step3General";
import Step4Preview from "../../../components/TournamentWizard/steps/Step4Preview";
import Step5General from "../../../components/TournamentWizard/steps/Step5General";
import Step6Review from "../../../components/TournamentWizard/steps/Step6Review";

const TournamentWizard = () => {
  const { id } = useParams();
  const location = useLocation();

  const isEditMode = !!id;
  const initialStep = location.state?.step || 1;
  const steps = [
    { number: 1, title: "Setting", component: Step1General },
    { number: 2, title: "Add player", component: Step2AddPlayer },
    { number: 3, title: "Add table", component: Step3General },
    { number: 4, title: "Preview Draw", component: Step4Preview },
    { number: 5, title: "Upload Flyer", component: Step5General },
    { number: 6, title: "Review", component: Step6Review },
  ];

  const handleComplete = (tournamentData) => {
    console.log("Tournament created:", tournamentData);
    // Save tournament and navigate back
  };

  return (
    <StepWizard
      steps={steps}
      onComplete={handleComplete}
      tournamentId={id}
      isEditMode={isEditMode}
      initialStep={initialStep}
      initialState={location.state}
    />
  );
};

export default TournamentWizard;
