import React from 'react';
import { Button, Image } from 'antd';
import "../stepStyles/Step6Review.css";

// Component con để hiển thị một hàng dữ liệu
const ReviewRow = ({ label, value }) => (
  <div className="review-row">
    <span className="review-label">{label}</span>
    <span className="review-value">{value}</span>
  </div>
);

const Step6Review = ({ formData = {}, onFinish, onClear, onBack }) => {
  // Dữ liệu cho bảng Settings
  const settingsData = [
    { label: 'Name', value: formData.name },
    { label: 'Description', value: formData.description },
    { label: 'Start date', value: formData.startDate },
    { label: 'End date', value: formData.endDate },
    { label: 'Venue', value: formData.venue },
    { label: 'Player type', value: formData.playerType },
    { label: 'Tournament Type', value: formData.tournamentType },
    { label: 'Game type', value: formData.gameType },
    { label: 'Winners race to', value: formData.winnersRaceTo },
    { label: 'Losers race to', value: formData.losersRaceTo },
    { label: 'Bracket size', value: formData.bracketSize },
    { label: 'Players', value: formData.players?.length },
    { label: 'Tables', value: formData.tables?.length },
    { label: 'Rating system', value: formData.ratingSystem },
    { label: 'Break format', value: formData.breakFormat },
    { label: 'Rules', value: formData.rules },
    { label: 'Entry fee', value: formData.entryFee },
    { label: 'Tournament director', value: formData.tournamentDirector },
    { label: 'True double elimination', value: formData.trueDoubleElimination ? 'Yes' : 'No' },
    { label: 'Access', value: formData.access },
    { label: 'Flyer', value: formData.flyer?.name || 'Not uploaded' },
  ];

  // Dữ liệu cho bảng Stats & Time Projections (dữ liệu giả)
  const statsData = [
    { label: 'Total Players', value: formData.players?.length },
    { label: 'Total Tables', value: formData.tables?.length },
    { label: 'Bracket Size', value: formData.bracketSize },
    { label: 'Total Rounds', value: '5' },
    { label: 'Total Matches', value: '31' },
    { label: 'Total Byes', value: '0' },
    { label: 'Total Matches Excluding Byes', value: '31' },
    { label: 'Total Winner Rounds', value: '5' },
    { label: 'Total Loser Rounds', value: '4' },
    { label: 'Total Winner Matches', value: '16' },
    { label: 'Total Winner Matches Excluding Byes', value: '16' },
    { label: 'Total Loser Matches', value: '15' },
    { label: 'Total Loser Matches Excluding Byes', value: '15' },
    { label: 'Total Games', value: 'N/A' },
    { label: 'Rules', value: formData.rules },
  ];

  return (
    <div className="review-container">
      <div className="review-header">
        <p className="step-title">STEP 6</p>
        <h2>Review Tournament Configuration</h2>
      </div>

      <div className="review-grid">
        {/* Cột Settings */}
        <div className="review-section">
          <h3>Settings</h3>
          <div className="review-card">
            {settingsData.map(item => (
              <ReviewRow key={item.label} label={item.label} value={item.value || 'N/A'} />
            ))}
          </div>
        </div>

        {/* Cột Stats & QR Code */}
        <div className="review-column-right">
          <div className="review-section">
            <h3>Stats & Time Projections</h3>
            <div className="review-card">
              {statsData.map(item => (
                <ReviewRow key={item.label} label={item.label} value={item.value || 'N/A'} />
              ))}
            </div>
          </div>

          <div className="review-section">
            <h3>Payment QR Code</h3>
            <div className="review-card qr-card">
              {formData.paymentQRCode ? (
                <Image src={formData.paymentQRCode} width={150} />
              ) : (
                <div className="qr-placeholder">
                  <p>No QR Code Generated</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="review-actions">
        <Button onClick={onBack}>Back</Button>
        <div>
          <Button onClick={onClear} style={{ marginRight: 8 }}>Clear</Button>
          <Button type="primary" onClick={onFinish} className="finish-button">Finish</Button>
        </div>
      </div>
    </div>
  );
};

export default Step6Review;