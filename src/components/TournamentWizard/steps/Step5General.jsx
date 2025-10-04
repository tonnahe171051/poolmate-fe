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
}) => {
  const [messageApi, contextHolder] = message.useMessage();

  const [fileList, setFileList] = useState(data.flyer ? [data.flyer] : []);
  const [uploading, setUploading] = useState(false);

  // Ảnh đang lưu trong DB (nếu có)
  const [uploadedFlyer, setUploadedFlyer] = useState(
    data.flyerUrl ? { url: data.flyerUrl, publicId: data.flyerPublicId } : null
  );

  // File user vừa chọn nhưng CHƯA upload (đợi bấm Save)
  const [pendingFile, setPendingFile] = useState(null);
  const previewUrlRef = useRef(null);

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

      if (!data?.tournamentId) {
        messageApi.error("Please create the tournament first.");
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

      if (!data?.tournamentId) {
        messageApi.error("Please create the tournament first.");
        return;
      }

      let finalUrl = uploadedFlyer?.url || null;
      let finalPublicId = uploadedFlyer?.publicId || null;

      // Có file mới chọn thì bây giờ mới upload thật
      if (pendingFile) {
        const uploadResult = await mediaService.uploadFlyer(
          pendingFile,
          data.tournamentId
        );

        finalUrl = uploadResult.flyerUrl;
        finalPublicId = uploadResult.flyerPublicId;

        // Gắn vào DB
        try {
          await mediaService.updateTournamentFlyer(
            data.tournamentId,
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
        <div className="step5-general__upload-container">
          <div className="step5-general__upload-section">
            <Spin spinning={uploading}>
              <Dragger {...uploadProps} className="step5-general__upload-area">
                {uploadedFlyer || fileList.length > 0 ? (
                  <div className="step5-general__image-preview">
                    <img
                      src={fileList[0]?.url || uploadedFlyer?.url}
                      alt="Tournament Flyer"
                      className="step5-general__preview-image"
                    />
                    <p className="step5-general__replace-hint">
                      Click or drag to replace image
                    </p>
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
          >
            Save and Review
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Step5General;
