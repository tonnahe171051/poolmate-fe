import React from "react";
import "./footer.css";
import { Layout, Row, Col, Divider } from "antd";
import { FacebookFilled, InstagramFilled } from "@ant-design/icons";
import { Link } from "react-router-dom";
const { Footer } = Layout;

const PoolmateFooter = () => {
  return (
    <Footer className="pm-footer">
      <Divider className="pm-footer__divider" />
      <Row justify="center" align="middle" gutter={[32, 16]}>
        <Col>
          <FacebookFilled className="pm-footer__icon" />
        </Col>
        <Col>
          <InstagramFilled className="pm-footer__icon" />
        </Col>
      </Row>
      <Row
        justify="center"
        align={"middle"}
        gutter={[32, 16]}
        className="pm-footer__links"
      >
        <Col>
          <Link to="/about">About </Link>
        </Col>
        <Col>
          <Link to="/contact">Contact us </Link>
        </Col>
        <Col>
          <Link to="/faqs">FAQS </Link>
        </Col>
        <Col>
          <Link to="/terms">Terms and conditions </Link>
        </Col>
        <Col>
          <Link to="/privacy">Privacy </Link>
        </Col>
        <Col>
          <Link to="/about">About </Link>
        </Col>
      </Row>
      <Row justify={"center"} style={{ marginTop: 16 }}>
        <Col>
          <span>Copyright © 2025 PoolMate. All rights reserved.</span>
        </Col>
      </Row>
    </Footer>
  );
};

export default PoolmateFooter;
