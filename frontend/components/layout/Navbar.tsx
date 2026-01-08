"use client";

import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import GuestNavbar from "./GuestNavbar";
import AuthNavbar from "./AuthNavbar";
import { useEffect, useState } from "react";

export default function Navbar() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <GuestNavbar />;
  }

  return isAuthenticated ? <AuthNavbar /> : <GuestNavbar />;
}