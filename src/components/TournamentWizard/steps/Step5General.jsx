import React, { useState, useRef, useEffect } from "react";
import { Button, Upload, message, Spin } from "antd";
import { InboxOutlined } from "@ant-design/icons";
import { mediaService } from "../../../services";

const { Dragger } = Upload;

const Step5General = ({
  title = "Step 5",
  data = {},
  onNext,
  onBack,
  onClear,
  isFirstStep,
  isLastStep,
  tournamentId,      // ← ADD THIS PROP
  isUpdateMode,      // ← ADD THIS PROP  
}) => {
  const [messageApi, contextHolder] = message.useMessage();

  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Ảnh đang lưu trong DB (nếu có)
  const [uploadedFlyer, setUploadedFlyer] = useState(null);

  // File user vừa chọn nhưng CHƯA upload (đợi bấm Save)
  const [pendingFile, setPendingFile] = useState(null);
  const previewUrlRef = useRef(null);

  // Load existing flyer from tournament data
  useEffect(() => {
    const initializeFlyer = () => {
      // Priority: data.flyerUrl > tournamentData.flyerUrl
      const flyerUrl = data.flyerUrl || data.tournamentData?.flyerUrl;
      const flyerPublicId = data.flyerPublicId || data.tournamentData?.flyerPublicId;
      
      console.log('Step5 - Initializing flyer:', {
        'data.flyerUrl': data.flyerUrl,
        'data.flyerPublicId': data.flyerPublicId,
        'data.tournamentData?.flyerUrl': data.tournamentData?.flyerUrl,
        'data.tournamentData?.flyerPublicId': data.tournamentData?.flyerPublicId,
        'final flyerUrl': flyerUrl,
        'final flyerPublicId': flyerPublicId
      });
      
      if (flyerUrl) {
        console.log('✅ Loading existing flyer:', flyerUrl);
        setUploadedFlyer({ url: flyerUrl, publicId: flyerPublicId });
        
        // Create file list item for display
        setFileList([{
          uid: 'existing-flyer',
          name: 'Tournament Flyer',
          status: 'done',
          url: flyerUrl,
        }]);
      } else {
        console.log('❌ No existing flyer found');
        // No existing flyer
        setUploadedFlyer(null);
        setFileList([]);
      }
    };

    initializeFlyer();
  }, [data.flyerUrl, data.flyerPublicId, data.tournamentData]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const uploadProps = {
    name: "flyer",
    multiple: false,
    fileList,
    accept: ".jpg,.jpeg,.png",

    // Chặn upload mặc định, chỉ tạo preview local
    beforeUpload: (file) => {
      const isJpgOrPng =
        file.type === "image/jpeg" || file.type === "image/png";
      if (!isJpgOrPng) {
        messageApi.error("You can only upload JPG/PNG file!");
        return Upload.LIST_IGNORE;
      }
      const isLt5M = file.size / 1024 / 1024 < 5;
      if (!isLt5M) {
        messageApi.error("Image must smaller than 5MB!");
        return Upload.LIST_IGNORE;
      }

      if (!tournamentId && !data?.tournamentId) {
        messageApi.error("Please create the tournament first (complete Step 1).");
        return Upload.LIST_IGNORE;
      }

      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      const previewUrl = URL.createObjectURL(file);
      previewUrlRef.current = previewUrl;

      setPendingFile(file);       
      setUploadedFlyer(null);     
      setFileList([
        {
          uid: String(Date.now()),
          name: file.name,
          status: "ready",
          url: previewUrl,       
          originFileObj: file,
        },
      ]);

      return false;               
    },

    onRemove: () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
      setFileList([]);
      setPendingFile(null);
      // Không đụng uploadedFlyer (ảnh DB) ở đây. Xóa DB phải là nút riêng.
    },

    showUploadList: false,
  };

  const handleNext = async () => {
    try {
      setUploading(true);

      if (!tournamentId && !data?.tournamentId) {
        messageApi.error("Please create the tournament first (complete Step 1).");
        return;
      }

      const currentTournamentId = tournamentId || data?.tournamentId;

      let finalUrl = uploadedFlyer?.url || null;
      let finalPublicId = uploadedFlyer?.publicId || null;

      // Có file mới chọn thì bây giờ mới upload thật
      if (pendingFile) {
        const uploadResult = await mediaService.uploadFlyer(
          pendingFile,
          currentTournamentId
        );

        finalUrl = uploadResult.flyerUrl;
        finalPublicId = uploadResult.flyerPublicId;

        // Gắn vào DB
        try {
          await mediaService.updateTournamentFlyer(
            currentTournamentId,
            uploadResult
          );
        } catch (e) {
          console.warn("Update tournament flyer failed:", e);
        }

        setUploadedFlyer({ url: finalUrl, publicId: finalPublicId });
        setPendingFile(null);
      }

      messageApi.success("Saved flyer.");
      onNext({
        flyer: fileList[0] || null,
        flyerUrl: finalUrl,
        flyerPublicId: finalPublicId,
      });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Save flyer failed.";
      messageApi.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleClear = () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;
    setFileList([]);
    setPendingFile(null);
    setUploadedFlyer(null); 
    onClear && onClear();
  };

  return (
    <div className="step-form step5-general">
      {contextHolder}
      <div className="step-form__header">
        <h2 className="step-form__title">Upload Flyer</h2>
      </div>

      <div className="step5-general__content">
        {/* Tournament ID Check Notice */}
        {!tournamentId && !data?.tournamentId && (
          <div className="step5-general__notice">
            <div style={{
              padding: "16px",
              background: "#fff7e6",
              border: "1px solid #ffd666",
              borderRadius: "8px",
              marginBottom: "20px",
              textAlign: "center"
            }}>
              <div style={{ color: "#d48806", fontWeight: "bold", marginBottom: "8px" }}>
                ⚠️ Tournament Required
              </div>
              <div style={{ color: "#8c8c8c" }}>
                Please complete Step 1 (Tournament Info) to upload flyer.
                <br />
                A tournament must be created first to associate the flyer.
              </div>
            </div>
          </div>
        )}

        <div className="step5-general__upload-container"
             style={{ 
               opacity: (!tournamentId && !data?.tournamentId) ? 0.5 : 1,
               pointerEvents: (!tournamentId && !data?.tournamentId) ? 'none' : 'auto'
             }}>
          <div className="step5-general__upload-section">
            <Spin spinning={uploading}>
              <Dragger {...uploadProps} className="step5-general__upload-area">
                {uploadedFlyer || (fileList.length > 0 && pendingFile) ? (
                  <div className="step5-general__image-preview">
                    <img
                      src={uploadedFlyer?.url || fileList[0]?.url}
                      alt="Tournament Flyer"
                      className="step5-general__preview-image"
                    />
                    <div className="step5-general__image-overlay">
                      <p className="step5-general__replace-hint">
                        {pendingFile ? 'New image selected - Click "Save and Review" to upload' : 'Click or drag to replace image'}
                      </p>
                      {uploadedFlyer && !pendingFile && (
                        <div className="step5-general__image-status">
                          ✅ Saved to tournament
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="step5-general__upload-placeholder">
                    <p className="ant-upload-drag-icon">
                      <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">
                      Click or drag a flyer image here to upload
                    </p>
                  </div>
                )}
              </Dragger>
            </Spin>

            {fileList.length > 0 && (
              <div className="step5-general__file-info">
                <span className="step5-general__filename">
                  📄 {fileList[0].name}
                </span>
                <button
                  className="step5-general__remove-btn"
                  onClick={handleClear}
                >
                  ✕
                </button>
              </div>
            )}

            <div className="step5-general__requirements">
              <p className="requirements-text">
                Flyers must be in JPG or PNG format and 5MB or less
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="step-form__actions">
        <div className="step-form__actions-left">
          {!isFirstStep && (
            <Button onClick={onBack} size="large">
              Go back
            </Button>
          )}
        </div>

        <div className="step-form__actions-right">
          <Button onClick={handleClear} size="large" style={{ marginRight: 16 }}>
            Clear
          </Button>

          <Button
            type="primary"
            onClick={handleNext}
            size="large"
            className="step-form__next-btn"
            disabled={!tournamentId && !data?.tournamentId}
            title={(!tournamentId && !data?.tournamentId) ? "Complete Step 1 first" : ""}
          >
            Save and Review
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Step5General;
