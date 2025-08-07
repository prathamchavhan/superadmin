"use client";
import Link from "next/link";
import Image from "next/image";
import "./sidebar.css";
import { usePathname } from "next/navigation";
import { AiFillBook } from "react-icons/ai";
import { BsBriefcase } from "react-icons/bs";
import { BsDatabase } from "react-icons/bs";
import { LuNewspaper } from "react-icons/lu";
import { LuTicketMinus } from "react-icons/lu";
import { RiTeamLine } from "react-icons/ri";
import { CiCreditCard1 } from "react-icons/ci";
import { MdMiscellaneousServices } from "react-icons/md";
import { PiToolboxDuotone } from "react-icons/pi";
export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Image src="/images/unnamed.png" width={40} height={40} alt="Hyreso Logo" />
        <span className="logo-text ">Hyreso</span>
      </div>

      <nav className="nav-links  ">
        <Link href="/dashboard" >
          <AiFillBook />  Dashoard
        </Link>
        <Link href="/dashboard/jobs" className={pathname === "/dashboard/jobs" ? "active" : ""}>
          <BsBriefcase />  Jobs
        </Link>
        <Link href="/dashboard/database" className={pathname === "/dashboard/database" ? "active" : ""}>
          <BsDatabase /> Database
        </Link>
        <Link href="/news" className={pathname === "/news" ? "active" : ""}>
          <LuNewspaper />News
        </Link>
        <Link href="/dashboard/events" className={pathname === "/dashboard/events" ? "active" : ""}>
          <LuTicketMinus />Events
        </Link>
        <Link href="/dashboard/billing" className={pathname === "/dashboard/billing" ? "active" : ""}>
          <CiCreditCard1 />Billing
        </Link>
        <Link href="/dashboard/team" className={pathname === "/dashboard/team" ? "active" : ""}>
         <RiTeamLine /> Team
        </Link>
        <Link href="/dashboard/services" className={pathname === "/dashboard/services" ? "active" : ""}>
         <PiToolboxDuotone />Services
        </Link>
        <Link href="/dashboard/questions-bank" className={pathname === "/dashboard/questions-bank" ? "active" : ""}>
          <MdMiscellaneousServices />setting
        </Link>
      </nav>
    </aside>
  );
}
