import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Tabs, Spin } from "antd";
import {
  LeftOutlined,
  ShareAltOutlined,
  CodeOutlined,
} from "@ant-design/icons";
import TournamentOverview from "./TournamentOverview";
import TournamentBracket from "./TournamentBracket";
import LiveScores from "./LiveScores";
import Players from "./Players";
import "../css/viewTournament.css";

const { TabPane } = Tabs;

const ViewTournament = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [loading] = useState(false);

  // Scroll to top when component mounts or id changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const tournamentData = {
    name: "PERI OPEN 9-BALL POOL CHAMPIONSHIP 2023",
    description: "-",
    startDate: "Fri, Oct 6, 2023 12:29 AM (Asia/Saigon)",
    endDate: "Mon, Oct 9, 2023 8:14 PM (Asia/Saigon)",
    playerType: "Singles",
    tournamentType: "Double Elimination",
    tournamentFormat: "Standard",
    gameType: "Nine Ball",
    winnersStage1: "9",
    winnersStage2: "11",
    losersStage1: "8",
    losersStage2: "",
    finalsRace: "13",
    bracketSize: "128",
    players: "128 Players",
    tables: "16 Tables",
    ratingSystem: "N/A",
    breakFormat: "Winner Break",
    rules: "BCA",
    entryFee: "N/A",
    adminFee: "N/A",
    addedMoney: "N/A",
    payoutType: "custom",
    drawType: "Seeded",
    prize: "$2500 Added",
    sidePots: "$50 - Winner Take All\n$100 - Pays 1st - 3rd",
    openSpots: 5,
    registrationEnds: "in 4 months",
    signupCutoff: "30 Min",
    venue: {
      name: "Lake Geneva Billiards",
      address: "772 W. Main Street, Lake Geneva, Wisconsin 53147 US",
    },
    payouts: {
      total: "$0",
      auction: "$0",
    },
    playersList: [
      {
        id: 1,
        name: "Fedor Gorst",
        country: "US",
        skillLevel: "A+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 2,
        name: "Michael Feliciano",
        country: "PH",
        skillLevel: "A",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 3,
        name: "Anthony Raga",
        country: "PH",
        skillLevel: "A",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 4,
        name: "James Aranas",
        country: "PH",
        skillLevel: "A",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 5,
        name: "Niels Feijen",
        country: "NL",
        skillLevel: "A+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 6,
        name: "Francisco Sanchez-Ruiz",
        country: "ES",
        skillLevel: "A+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 7,
        name: "Carlo Biado",
        country: "PH",
        skillLevel: "A",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 8,
        name: "Albin Ouschan",
        country: "AT",
        skillLevel: "A+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 9,
        name: "Shane Van Boening",
        country: "US",
        skillLevel: "A+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 10,
        name: "Joshua Filler",
        country: "DE",
        skillLevel: "A+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 11,
        name: "Jayson Shaw",
        country: "GB",
        skillLevel: "A+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 12,
        name: "Ko Pin-yi",
        country: "TW",
        skillLevel: "A+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 13,
        name: "Jonás Souto Comino",
        country: "ES",
        skillLevel: "B+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 14,
        name: "Tyler Styer",
        country: "US",
        skillLevel: "B+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 15,
        name: "Max Lechner",
        country: "PL",
        skillLevel: "A",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 16,
        name: "Marvin Asis",
        country: "PH",
        skillLevel: "B",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 17,
        name: "Bui Truong An",
        country: "VN",
        skillLevel: "B",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 18,
        name: "Roland Garcia",
        country: "PH",
        skillLevel: "B+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 19,
        name: "Oliver Szolnoki",
        country: "HU",
        skillLevel: "B+",
        status: "Confirmed",
        seed: null,
        place: null,
      },
      {
        id: 20,
        name: "Johann Chua",
        country: "PH",
        skillLevel: "A",
        status: "Confirmed",
        seed: null,
        place: null,
      },
    ],
    totalPlayers: 20,
    results: [
      {
        place: 1,
        name: "Fedor Gorst",
        country: "RU",
        matchHistory: [
          "W",
          "W",
          "W",
          "W",
          "W",
          "W",
          "W",
          "W",
          "L",
          "W",
          "L",
          "W",
        ],
        earnings: "-",
      },
      {
        place: 2,
        name: "Michael Feliciano",
        country: "PH",
        matchHistory: [
          "W",
          "W",
          "W",
          "W",
          "W",
          "W",
          "W",
          "W",
          "L",
          "W",
          "L",
          "W",
          "W",
        ],
        earnings: "-",
      },
      {
        place: 3,
        name: "Anthony Raga",
        country: "PH",
        matchHistory: ["W", "W", "W", "W", "L", "W", "W", "L", "W", "W"],
        earnings: "-",
      },
      {
        place: 3,
        name: "James Aranas",
        country: "PH",
        matchHistory: ["W", "W", "W", "L", "W", "W", "W", "L", "W", "L", "W"],
        earnings: "-",
      },
      {
        place: 5,
        name: "Niels Feijen",
        country: "NL",
        matchHistory: ["W", "W", "L", "W", "W", "L", "L", "L", "W"],
        earnings: "-",
      },
      {
        place: 5,
        name: "Francisco Sanchez-Ruiz",
        country: "ES",
        matchHistory: ["W", "W", "W", "W", "W", "W", "L", "W", "W"],
        earnings: "-",
      },
      {
        place: 7,
        name: "Carlo Biado",
        country: "PH",
        matchHistory: ["W", "W", "W", "L", "W", "L", "W", "L"],
        earnings: "-",
      },
      {
        place: 7,
        name: "Albin Ouschan",
        country: "AT",
        matchHistory: ["W", "W", "L", "W", "W", "L", "L"],
        earnings: "-",
      },
      {
        place: 9,
        name: "Shane Van Boening",
        country: "US",
        matchHistory: ["W", "W", "L", "L", "W", "L"],
        earnings: "-",
      },
      {
        place: 9,
        name: "Joshua Filler",
        country: "DE",
        matchHistory: ["W", "L", "W", "W", "L", "L"],
        earnings: "-",
      },
      {
        place: 9,
        name: "Jayson Shaw",
        country: "GB",
        matchHistory: ["W", "W", "W", "L", "L"],
        earnings: "-",
      },
      {
        place: 9,
        name: "Ko Pin-yi",
        country: "TW",
        matchHistory: ["W", "W", "L", "W", "L"],
        earnings: "-",
      },
    ],
    matches: [
      {
        id: "T1",
        raceTo: 11,
        player1: { name: "Fedor Gorst", country: "US", score: 9 },
        player2: { name: "Jonás Souto Comino", country: "ES", score: 9 },
      },
      {
        id: "T3",
        raceTo: 11,
        player1: { name: "Francisco Sanchez Ruiz", country: "ES", score: 2 },
        player2: { name: "Tyler Styer", country: "US", score: 2 },
      },
      {
        id: "T5",
        raceTo: 11,
        player1: { name: "Max Lechner", country: "PL", score: 8 },
        player2: { name: "Joshua Filler", country: "DE", score: 6 },
      },
      {
        id: "T7",
        raceTo: 11,
        player1: { name: "Marvin Asis", country: "PH", score: 2 },
        player2: { name: "Bui Truong An", country: "VN", score: 2 },
      },
      {
        id: "T9",
        raceTo: 11,
        player1: { name: "Roland Garcia", country: "PH", score: 6 },
        player2: { name: "Oliver Szolnoki", country: "HU", score: 7 },
      },
      {
        id: "T11",
        raceTo: 11,
        player1: { name: "Johann Chua", country: "PH", score: 8 },
        player2: { name: "Max Eberle", country: "US", score: 8 },
      },
      {
        id: "T13",
        raceTo: 11,
        player1: { name: "Jeffrey Ignacio", country: "PH", score: 7 },
        player2: { name: "Aloysius Yapp", country: "SG", score: 10 },
      },
      {
        id: "T15",
        raceTo: 11,
        player1: { name: "Bernie Regalario", country: "PH", score: 8 },
        player2: { name: "Dimitris Loukatos", country: "GR", score: 7 },
      },
      {
        id: "T2",
        raceTo: 11,
        player1: { name: "Naoyuki Oi", country: "JP", score: 3 },
        player2: { name: "Shane Van Boening", country: "US", score: 2 },
      },
      {
        id: "T4",
        raceTo: 11,
        player1: { name: "Duong Quoc Hoang", country: "VN", score: 2 },
        player2: { name: "Daniel Maciol", country: "PL", score: 1 },
      },
      {
        id: "T6",
        raceTo: 11,
        player1: { name: "Moritz Neuhausen", country: "DE", score: 8 },
        player2: { name: "Mario He", country: "AT", score: 8 },
      },
      {
        id: "T8",
        raceTo: 11,
        player1: { name: "Eklent Kaci", country: "AL", score: 7 },
        player2: { name: "Joao Grilo", country: "PT", score: 8 },
      },
      {
        id: "T10",
        raceTo: 11,
        player1: { name: "Wu Kun Lin", country: "TW", score: 2 },
        player2: { name: "Aleksa Pecelj", country: "RS", score: 0 },
      },
      {
        id: "T12",
        raceTo: 11,
        player1: { name: "Robbie Capito", country: "PH", score: 0 },
        player2: { name: "Ameer Ali", country: "IN", score: 0 },
      },
      {
        id: "T14",
        raceTo: 11,
        player1: { name: "Tobias Bongers", country: "DE", score: 6 },
        player2: { name: "Patric Gonzales", country: "PH", score: 8 },
      },
      {
        id: "T16",
        raceTo: 11,
        player1: { name: "Jefrey Roda", country: "PH", score: 3 },
        player2: { name: "Fu Che Wei", country: "TW", score: 1 },
      },
    ],
  };

  const handleBack = () => {
    navigate("/tournaments");
  };

  const handleShare = () => {
    console.log("Share tournament");
  };

  const handleEmbed = () => {
    console.log("Embed tournament");
  };

  return (
    <div className="view-tournament">
      <div className="view-tournament__header">
        <div className="view-tournament__header-content">
          <Button
            icon={<LeftOutlined />}
            onClick={handleBack}
            className="view-tournament__back-btn"
            type="text"
          >
            Back
          </Button>
          <h1 className="view-tournament__title">{tournamentData.name}</h1>
          <div className="view-tournament__actions">
            <Button
              icon={<CodeOutlined />}
              onClick={handleEmbed}
              className="view-tournament__action-btn"
            >
              Embed
            </Button>
            <Button
              icon={<ShareAltOutlined />}
              onClick={handleShare}
              className="view-tournament__action-btn"
            >
              Share
            </Button>
          </div>
        </div>
      </div>

      <div className="view-tournament__nav">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="view-tournament__tabs"
        >
          <TabPane tab="OVERVIEW" key="overview" />
          <TabPane tab="BRACKET/MATCHES" key="bracket" />
          <TabPane tab="LIVE SCORES" key="livescores" />
          <TabPane tab="PLAYERS" key="players" />
        </Tabs>
      </div>

      <div className="view-tournament__content">
        {loading ? (
          <div className="view-tournament__loading">
            <Spin size="large" />
          </div>
        ) : (
          <>
            {activeTab === "bracket" ? (
              <TournamentBracket tournamentData={tournamentData} />
            ) : activeTab === "overview" ? (
              <TournamentOverview tournamentData={tournamentData} />
            ) : activeTab === "livescores" ? (
              <LiveScores />
            ) : activeTab === "players" ? (
              <Players tournamentData={tournamentData} />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
};

export default ViewTournament;
