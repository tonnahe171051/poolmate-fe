import React from "react";

const PayoutPreviewSection = ({
  isLoadingPreview,
  payoutPreview,
  currentFormData,
}) => {
  return (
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
            {(currentFormData?.entryFee || 0) * (payoutPreview.players || 0)}
          </p>
          <p>
            <strong>Added Money:</strong> ${currentFormData?.addedMoney || 0}
          </p>
          <p>
            <strong>Admin Fee:</strong> -${currentFormData?.adminFee || 0}
          </p>
          {payoutPreview.breakdown && payoutPreview.breakdown.length > 0 && (
            <div>
              <h5>Payout Distribution:</h5>
              <ul>
                {payoutPreview.breakdown.map((payout, index) => (
                  <li key={index}>
                    Rank {payout.rank}: ${payout.amount} ({payout.percent}%)
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div style={{ color: "#666" }}>
          <p>
            Fill in Entry Fee, Payout Structure, and Estimated Bracket Size to
            see payout preview.
          </p>
        </div>
      )}
    </div>
  );
};

export default PayoutPreviewSection;
