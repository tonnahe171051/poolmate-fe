import React, { useState } from "react";
import { Button, Upload, message } from "antd";
import { InboxOutlined } from "@ant-design/icons";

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

  const uploadProps = {
    name: 'flyer',
    multiple: false,
    fileList: fileList,
    accept: '.jpg,.jpeg,.png',
    beforeUpload: (file) => {
      const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
      if (!isJpgOrPng) {
        message.error('You can only upload JPG/PNG file!');
        return false;
      }
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isLt2M) {
        message.error('Image must smaller than 2MB!');
        return false;
      }
      
      // Set the file to state for preview
      setFileList([file]);
      return false; // Prevent auto upload
    },
    onRemove: () => {
      setFileList([]);
    },
    showUploadList: {
      showPreviewIcon: true,
      showRemoveIcon: true,
      showDownloadIcon: false,
    },
  };

  const handleNext = () => {
    onNext({ flyer: fileList[0] || null });
  };

  const handleClear = () => {
    setFileList([]);
    onClear();
  };

  return (
    <div className="step-form step5-general">
      <div className="step-form__header">
        <h2 className="step-form__title">Upload Flyer</h2>
      </div>

      <div className="step5-general__content">
        <div className="step5-general__upload-section">
          <Dragger {...uploadProps} className="step5-general__upload-area">
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">
              Click or drag a flyer image here to upload
            </p>
          </Dragger>
          
          <div className="step5-general__requirements">
            <p className="requirements-text">
              Flyers must be in JPG or PNG format and 2MB or less
            </p>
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