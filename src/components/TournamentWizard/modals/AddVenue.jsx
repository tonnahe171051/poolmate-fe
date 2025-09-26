import { Button, Col, Input, Modal, Radio, Row, Select } from "antd";
import { useState } from "react";

const { TextArea } = Input;
const { Option } = Select;

const AddVenue = ({ visible, onCancel, onOk }) => {
  const [formData, setFormData] = useState({
    venueName: "",
    venueType: "",
    operatingHours: "",
    description: "",
    address1: "",
    address2: "",
    city: "",
    country: "",
    region: "",
    postalCode: "",
    phoneNumber: "",
    emailAddress: "",
    website: "",
    facebookLink: "",
    instagramLink: "",
    twitterLink: "",
    access: "public",
    digitalPoolInstall: false,
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = () => {
    onOk(formData);
    // Reset form
    setFormData({
      venueName: "",
      venueType: "",
      operatingHours: "",
      description: "",
      address1: "",
      address2: "",
      city: "",
      country: "",
      region: "",
      postalCode: "",
      phoneNumber: "",
      emailAddress: "",
      website: "",
      facebookLink: "",
      instagramLink: "",
      twitterLink: "",
      access: "public",
      digitalPoolInstall: false,
    });
  };

  const handleCancel = () => {
    onCancel();
    // Reset form
    setFormData({
      venueName: "",
      venueType: "",
      operatingHours: "",
      description: "",
      address1: "",
      address2: "",
      city: "",
      country: "",
      region: "",
      postalCode: "",
      phoneNumber: "",
      emailAddress: "",
      website: "",
      facebookLink: "",
      instagramLink: "",
      twitterLink: "",
      access: "public",
      digitalPoolInstall: false,
    });
  };

  return (
    <Modal
      title="Add Venue"
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={500}
      centered
      className="add-venue-modal"
    >
      <div className="add-venue-form">
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Venue Name</label>
              <Input
                placeholder="Value"
                value={formData.venueName}
                onChange={(e) => handleInputChange("venueName", e.target.value)}
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Venue Type</label>
              <Select
                placeholder="Value"
                value={formData.venueType}
                onChange={(value) => handleInputChange("venueType", value)}
                style={{ width: "100%" }}
              >
                <Option value="pool_hall">Pool Hall</Option>
                <Option value="bar">Bar</Option>
                <Option value="club">Club</Option>
                <Option value="sports_center">Sports Center</Option>
                <Option value="other">Other</Option>
              </Select>
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Operating Hours</label>
              <Input
                placeholder="Value"
                value={formData.operatingHours}
                onChange={(e) =>
                  handleInputChange("operatingHours", e.target.value)
                }
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Description</label>
              <TextArea
                placeholder="Value"
                value={formData.description}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
                rows={4}
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Address 1</label>
              <Input
                placeholder="Value"
                value={formData.address1}
                onChange={(e) => handleInputChange("address1", e.target.value)}
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Address 2</label>
              <Input
                placeholder="Value"
                value={formData.address2}
                onChange={(e) => handleInputChange("address2", e.target.value)}
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">City</label>
              <Input
                placeholder="Value"
                value={formData.city}
                onChange={(e) => handleInputChange("city", e.target.value)}
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Country</label>
              <Input
                placeholder="Value"
                value={formData.country}
                onChange={(e) => handleInputChange("country", e.target.value)}
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Region</label>
              <Input
                placeholder="Value"
                value={formData.region}
                onChange={(e) => handleInputChange("region", e.target.value)}
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Postal Code</label>
              <Input
                placeholder="Value"
                value={formData.postalCode}
                onChange={(e) =>
                  handleInputChange("postalCode", e.target.value)
                }
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Phone Number</label>
              <Input
                placeholder="Value"
                value={formData.phoneNumber}
                onChange={(e) =>
                  handleInputChange("phoneNumber", e.target.value)
                }
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Email Address</label>
              <Input
                placeholder="Value"
                value={formData.emailAddress}
                onChange={(e) =>
                  handleInputChange("emailAddress", e.target.value)
                }
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Website</label>
              <Input
                placeholder="Value"
                value={formData.website}
                onChange={(e) => handleInputChange("website", e.target.value)}
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Facebook Link</label>
              <Input
                placeholder="Value"
                value={formData.facebookLink}
                onChange={(e) =>
                  handleInputChange("facebookLink", e.target.value)
                }
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Instagram Link</label>
              <Input
                placeholder="Value"
                value={formData.instagramLink}
                onChange={(e) =>
                  handleInputChange("instagramLink", e.target.value)
                }
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Twitter Link</label>
              <Input
                placeholder="Value"
                value={formData.twitterLink}
                onChange={(e) =>
                  handleInputChange("twitterLink", e.target.value)
                }
              />
            </div>
          </Col>

          <Col span={24}>
            <div className="form-field">
              <label className="form-field__label">Access</label>
              <Radio.Group
                value={formData.access}
                onChange={(e) => handleInputChange("access", e.target.value)}
              >
                <Radio value="public">
                  Public - Anyone can view this venue.
                </Radio>
                <Radio value="private">
                  Private - Only users who have been given access can view this
                  venue.
                </Radio>
              </Radio.Group>
            </div>
          </Col>

          <Col span={24}>
            <div
              className="form-actions"
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "24px",
              }}
            >
              <Button
                onClick={handleCancel}
                style={{
                  backgroundColor: "#000",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 24px",
                  height: "auto",
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                style={{
                  backgroundColor: "#E5B300",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 24px",
                  height: "auto",
                }}
              >
                Create Venue
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    </Modal>
  );
};

export default AddVenue;
