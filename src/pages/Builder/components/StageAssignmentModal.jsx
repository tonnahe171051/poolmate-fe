import React, { useState, useEffect, useMemo } from "react";
import { Modal, Button, Spin, Alert, Space, message } from "antd";
import {
  ReloadOutlined,
  CheckCircleOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import tournamentService from "../../../services/tournamentService";
import { BracketPreviewSection } from "../../../components/TournamentWizard/sections/BracketPreviewSection";

/**
 * StageAssignmentModal - Manual assignment modal for next stage
 * Similar to Step 4 but for multi-stage tournaments
 */
const StageAssignmentModal = ({
  visible,
  tournamentId,
  nextStageNo,
  onClose,
  onConfirm,
  getContainer, // Add getContainer prop for fullscreen support
}) => {
  const [loading, setLoading] = useState(false);
  const [stagePreview, setStagePreview] = useState(null);
  const [manualAssignments, setManualAssignments] = useState([]);

  // Fetch stage preview when modal opens
  useEffect(() => {
    if (visible && tournamentId && nextStageNo) {
      fetchStagePreview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, tournamentId, nextStageNo]);

  const fetchStagePreview = async () => {
    try {
      setLoading(true);
      const preview = await tournamentService.previewStage(
        tournamentId,
        nextStageNo
      );
      setStagePreview(preview);
    } catch (error) {
      console.error("Error fetching stage preview:", error);
      message.error("Failed to load stage preview");
    } finally {
      setLoading(false);
    }
  };

  // Extract available players from stage preview
  const availablePlayers = useMemo(() => {
    if (!stagePreview?.brackets) return [];

    const players = [];
    stagePreview.brackets.forEach((bracket) => {
      bracket.rounds?.forEach((round) => {
        round.matches?.forEach((match) => {
          if (
            match.player1 &&
            !players.find((p) => p.id === match.player1.tpId)
          ) {
            players.push({
              id: match.player1.tpId, // BracketPreviewSection expects 'id' not 'tpId'
              tpId: match.player1.tpId,
              displayName: match.player1.displayName || match.player1.name,
              seed: match.player1.seed,
              country: match.player1.country,
              fargoRating: match.player1.fargoRating,
            });
          }
          if (
            match.player2 &&
            !players.find((p) => p.id === match.player2.tpId)
          ) {
            players.push({
              id: match.player2.tpId, // BracketPreviewSection expects 'id' not 'tpId'
              tpId: match.player2.tpId,
              displayName: match.player2.displayName || match.player2.name,
              seed: match.player2.seed,
              country: match.player2.country,
              fargoRating: match.player2.fargoRating,
            });
          }
        });
      });
    });

    return players.sort((a, b) => (a.seed || 999) - (b.seed || 999));
  }, [stagePreview]);

  // Initialize manual assignments from API data when stage preview loads
  useEffect(() => {
    if (stagePreview?.brackets && availablePlayers.length > 0) {
      // Extract current player assignments from the bracket structure
      const initialAssignments = [];
      let slotIndex = 0;

      stagePreview.brackets.forEach((bracket) => {
        // Only process first round to get initial seeds
        const firstRound = bracket.rounds?.find((r) => r.roundNo === 1);
        if (firstRound) {
          firstRound.matches?.forEach((match) => {
            if (match.player1) {
              initialAssignments.push({
                slotPosition: slotIndex++,
                tpId: match.player1.tpId,
              });
            }
            if (match.player2) {
              initialAssignments.push({
                slotPosition: slotIndex++,
                tpId: match.player2.tpId,
              });
            }
          });
        }
      });

      setManualAssignments(initialAssignments);
    }
  }, [stagePreview, availablePlayers]);

  // Handle generate random assignments
  const handleGenerateRandom = () => {
    if (!availablePlayers.length) return;

    const shuffled = [...availablePlayers].sort(() => Math.random() - 0.5);
    const assignments = shuffled.map((player, index) => ({
      slotPosition: index,
      tpId: player.tpId,
    }));

    setManualAssignments(assignments);
    message.success("Random assignments generated!");
  };

  // Handle manual player assignment (drag-drop)
  const handleAssignPlayer = (slotPosition, playerOrId) => {
    const newAssignments = [...manualAssignments];
    const existingIndex = newAssignments.findIndex(
      (a) => a.slotPosition === slotPosition
    );

    // Support both player object and player id for backward compatibility
    let tpId = null;
    if (playerOrId) {
      if (typeof playerOrId === "object") {
        // Player object with tpId or id
        tpId = playerOrId.tpId || playerOrId.id;
      } else {
        // Direct player id
        tpId = playerOrId;
      }
    }

    if (existingIndex >= 0) {
      newAssignments[existingIndex] = {
        slotPosition,
        tpId: tpId,
      };
    } else {
      newAssignments.push({ slotPosition, tpId: tpId });
    }

    setManualAssignments(newAssignments);
  };

  // Handle remove assignment
  const handleRemoveAssignment = (slotPosition) => {
    setManualAssignments((prev) => {
      const index = prev.findIndex((a) => a.slotPosition === slotPosition);
      if (index >= 0) {
        // Keep the slot but set tpId to null (show TBD)
        const newAssignments = [...prev];
        newAssignments[index] = { slotPosition, tpId: null };
        return newAssignments;
      }
      return prev;
    });
  };

  // Handle confirm
  const handleConfirm = () => {
    if (manualAssignments.length === 0) {
      message.warning("Please assign players before confirming");
      return;
    }

    onConfirm?.({
      type: "Manual",
      manualAssignments: manualAssignments,
    });
  };

  // Bracket mode based on stage type
  const bracketMode =
    stagePreview?.type === "DoubleElimination" ? "double" : "single";
  const bracketSize = stagePreview?.bracketSize || 16;

  // Transform stagePreview to bracketData format expected by BracketPreviewSection
  const bracketData = useMemo(() => {
    if (!stagePreview) return null;
    return {
      stage1: stagePreview, // Wrap in stage1 structure
    };
  }, [stagePreview]);

  return (
    <Modal
      title={`Stage ${nextStageNo} Player Assignment`}
      open={visible}
      onCancel={onClose}
      width={1200}
      getContainer={getContainer || undefined} // Use custom container for fullscreen support
      footer={[
        <Button key="cancel" icon={<CloseOutlined />} onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="confirm"
          type="primary"
          icon={<CheckCircleOutlined />}
          onClick={handleConfirm}
        >
          Confirm & Complete Stage
        </Button>,
      ]}
      style={{ top: 20 }}
      bodyStyle={{ maxHeight: "80vh", overflowY: "auto" }}
    >
      {loading ? (
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <Spin size="large" tip="Loading stage preview..." />
        </div>
      ) : (
        <DndProvider backend={HTML5Backend}>
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            {/* Manual Assignment Toolbar */}
            <div>
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={handleGenerateRandom}
                >
                  Generate Random
                </Button>
                <Alert
                  message={`${manualAssignments.length} / ${availablePlayers.length} players assigned`}
                  type="info"
                  showIcon
                />
              </Space>
            </div>

            {/* Manual Assignment Section */}
            <BracketPreviewSection
              bracketData={bracketData}
              tournamentPlayers={availablePlayers}
              bracketSize={bracketSize}
              bracketMode={bracketMode}
              bracketGenerationMode="manual"
              manualAssignments={manualAssignments}
              onAssignPlayer={handleAssignPlayer}
              onRemoveAssignment={handleRemoveAssignment}
            />
          </Space>
        </DndProvider>
      )}
    </Modal>
  );
};

export default StageAssignmentModal;
