import React from "react";
import { useParams } from "react-router-dom";
import ListPost from "./ListPost";
import Sidebar from "../../../components/Sidebar";
import "../css/createPost.css";

const UserPosts = () => {
  const { userId } = useParams();

  return (
    <div className="create-post-container">
      <div className="content-area">
        <Sidebar />
        <div style={{ flex: 1, maxWidth: "800px", margin: "0 auto" }}>
          <ListPost targetUserId={userId} />
        </div>
      </div>
    </div>
  );
};

export default UserPosts;
