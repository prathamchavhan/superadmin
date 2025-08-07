'use client';

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient"; // make sure this path is correct
import Sidebar from "./Sidebar";

export default function SidebarWrapper() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (data?.user) {
        setUser(data.user);
      }
    };
    checkUser();
  }, []);

  return user ? <Sidebar /> : null;
}
