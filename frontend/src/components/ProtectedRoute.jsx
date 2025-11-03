import React from "react";
import { Navigate } from "react-router-dom";
import { getUser } from "../utils/storage";

export default function ProtectedRoute({ children, requiredRole }) {
  const user = getUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (requiredRole && user.role !== requiredRole) {
    return <div style={{padding:20}}>Access denied. You need {requiredRole} role.</div>;
  }
  return children;
}
