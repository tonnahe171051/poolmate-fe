import React, { useState } from "react";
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
  const [fileList, setFileList] = useState(data.flyer ? [data.flyer] : []);
  const [uploading, setUploading] = useState(false);
  const [uploadedFlyer, setUploadedFlyer] = useState(data.flyerUrl ? {
    url: data.flyerUrl,
    publicId: data.flyerPublicId
  } : null);

  const uploadProps = {
    name: 'flyer',
    multiple: false,
    fileList: fileList,
    accept: '.jpg,.jpeg,.png',
    customRequest: async ({ file, onSuccess, onError }) => {
      try {
        console.log('Starting flyer upload...', file);
        setUploading(true);
        
        // Generate tournamentId if creating new tournament, or use existing one
        const tournamentId = data.tournamentId || `new_${Date.now()}`;
        const result = await mediaService.uploadFlyer(file, tournamentId);
        console.log('Flyer upload result:', result);
        
        setUploadedFlyer({
          url: result.flyerUrl,
          publicId: result.flyerPublicId
        });
        
        // Update file with uploaded URL for preview
        const uploadedFile = {
          uid: file.uid,
          name: file.name,
          status: 'done',
          url: result.flyerUrl,
          response: result
        };
        
        setFileList([uploadedFile]);
        message.success('Flyer uploaded successfully!');
        onSuccess(result);
      } catch (error) {
        console.error('Upload failed:', error);
        console.error('Error details:', error.response?.data || error.message);
        message.error(`Upload failed: ${error.response?.data?.message || error.message}`);
        onError(error);
      } finally {
        setUploading(false);
      }
    },
    beforeUpload: (file) => {
      const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
      if (!isJpgOrPng) {
        message.error('You can only upload JPG/PNG file!');
        return false;
      }
      const isLt5M = file.size / 1024 / 1024 < 5; // Increased to 5MB for flyers
      if (!isLt5M) {
        message.error('Image must smaller than 5MB!');
        return false;
      }
      return true;
    },
    onRemove: () => {
      setFileList([]);
      setUploadedFlyer(null);
    },
    showUploadList: false, // Ẩn list mặc định của Ant Design
  };

  const handleNext = () => {
    onNext({ 
      flyer: fileList[0] || null,
      flyerUrl: uploadedFlyer?.url || null,
      flyerPublicId: uploadedFlyer?.publicId || null
    });
  };

  const handleClear = () => {
    setFileList([]);
    setUploadedFlyer(null);
    onClear();
  };

  return (
    <div className="step-form step5-general">
      <div className="step-form__header">
        <h2 className="step-form__title">Upload Flyer</h2>
      </div>

      <div className="step5-general__content">
        <div className="step5-general__upload-container">
          <div className="step5-general__upload-section">
            <Spin spinning={uploading}>
              <Dragger {...uploadProps} className="step5-general__upload-area">
                {uploadedFlyer ? (
                  // Show uploaded image preview inside the upload area
                  <div className="step5-general__image-preview">
                    <img 
                      src={uploadedFlyer.url} 
                      alt="Tournament Flyer" 
                      className="step5-general__preview-image"
                    />
                    <p className="step5-general__replace-hint">
                      Click or drag to replace image
                    </p>
                  </div>
                ) : (
                  // Show upload placeholder when no image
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
            
            {/* Tên file ở dưới - custom */}
            {fileList.length > 0 && (
              <div className="step5-general__file-info">
                <span className="step5-general__filename">
                  📄 {fileList[0].name}
                </span>
                <button 
                  className="step5-general__remove-btn"
                  onClick={() => {
                    setFileList([]);
                    setUploadedFlyer(null);
                  }}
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
          <Button
            onClick={handleClear}
            size="large"
            style={{ marginRight: 16 }}
          >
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