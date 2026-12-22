import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  selectAuthLoading,
  selectUser,
} from "../redux/selectors/authSelectors";
import { Loading } from "./ui";

const PrivateRoute = ({ children }) => {
  const user = useSelector(selectUser);
  const loading = useSelector(selectAuthLoading);

  // A known user stays on the page while the account refreshes in the
  // background. Unmounting here would throw away what they typed.
  if (user) return children;
  if (loading) return <Loading label="Opening your account" />;
  return <Navigate to="/login" replace />;
};

export default PrivateRoute;
