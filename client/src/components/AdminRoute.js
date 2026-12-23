import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  selectAuthLoading,
  selectIsAdmin,
  selectUser,
} from "../redux/selectors/authSelectors";
import { Loading } from "./ui";

const AdminRoute = ({ children }) => {
  const user = useSelector(selectUser);
  const isAdmin = useSelector(selectIsAdmin);
  const loading = useSelector(selectAuthLoading);

  if (user) return isAdmin ? children : <Navigate to="/dashboard" replace />;
  if (loading) return <Loading label="Opening the admin panel" />;
  return <Navigate to="/login" replace />;
};

export default AdminRoute;
