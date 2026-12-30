"use client";
import Link from "next/link";
import { Search, User, Menu, X, Headphones, Plus } from "lucide-react";
import YoutubeIcon from "./YoutubeIcon";
import { useEffect, useState } from "react";
import Login from "./Login";
import AddSong from "./AddSong";
import ChangePassword from "./ChangePassword";
import { adminFetch } from "@/lib/adminFetch";

const Navbar = ({ search, setSearch }) => {
  const [showLogin, setShowLogin] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAddSong, setShowAddSong] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);

  useEffect(() => {
    const admin = localStorage.getItem("admin");
    if (admin === "true") setIsAdmin(true);
  }, []);

  const handleLogout = async () => {
    if (!(await adminFetch("/api/admin-logout", { method: "POST" }))) return;
    localStorage.removeItem("admin");
    setIsAdmin(false);
    window.location.reload();
  };

  return (
    <>
      <header className="w-full border-b border-[#6B1A1A]/10 bg-[#F2EBE0]/90 backdrop-blur-md sticky top-0 z-50">
        <div
          style={{ maxWidth: '1280px', width: '100%', marginLeft: 'auto', marginRight: 'auto' }}
          className="px-6 sm:px-10 lg:px-16 h-20 flex items-center justify-between relative"
        >
          {/* Left: Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group select-none shrink-0">
            <div className="w-9 h-9 rounded-md bg-[#6B1A1A] text-white flex items-center justify-center font-serif text-xl font-bold shadow-sm transition-transform group-hover:scale-105">
              V
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-xl font-bold text-[#4A1010] tracking-tight">
                Vibe
              </span>
              <span className="text-[9px] font-sans font-semibold tracking-[0.18em] uppercase text-[#C07A2B]">
                WITH KRISHNA
              </span>
            </div>
          </Link>

          {/* Center: Navigation Links */}
          <nav className="hidden md:flex items-center gap-10 absolute left-1/2 -translate-x-1/2">
            <NavLink href="/" label="Discover" active />
            <NavLink href="/#lyrics" label="Lyrics" />
            <NavLink href="https://youtube.com/@vibewithkrishna-z4z" label="YouTube" external />
          </nav>

          {/* Right: Actions (Search, Headphones, Admin / Sign In) */}
          <div className="flex items-center gap-4 shrink-0">
            {/* Search Input Toggle */}
            {setSearch && (
              <div className="relative flex items-center">
                {showSearchInput ? (
                  <div className="relative animate-fadeIn">
                    <input
                      type="text"
                      placeholder="Search bhajans..."
                      value={search || ""}
                      onChange={(e) => setSearch(e.target.value)}
                      autoFocus
                      className="w-40 sm:w-52 bg-[#EDE4D8] border border-[#6B1A1A]/20 rounded-full h-9 pl-3.5 pr-8 text-xs font-sans text-[#4A1010] placeholder-[#9B8B8B] focus:outline-none focus:ring-1 focus:ring-[#C07A2B]"
                    />
                    <button
                      onClick={() => { setShowSearchInput(false); setSearch(""); }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B1A1A]/50 hover:text-[#6B1A1A]"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowSearchInput(true)}
                    className="p-2 text-[#6B1A1A] hover:bg-[#6B1A1A]/5 rounded-full transition-colors cursor-pointer"
                    title="Search"
                  >
                    <Search size={18} />
                  </button>
                )}
              </div>
            )}

            {/* Audio Headphone Icon */}
            <a
              href="https://youtube.com/@vibewithkrishna-z4z"
              target="_blank"
              rel="noreferrer"
              className="p-2 text-[#6B1A1A] hover:bg-[#6B1A1A]/5 rounded-full transition-colors hidden sm:flex items-center justify-center cursor-pointer"
              title="Listen to Audio"
            >
              <Headphones size={19} />
            </a>

            {/* Admin / Sign In Button */}
            {isAdmin ? (
              <div className="hidden md:flex items-center gap-3 shrink-0 ml-1">
                <button
                  onClick={() => setShowAddSong(true)}
                  className="bg-[#6B1A1A] hover:bg-[#4A1010] text-white font-sans text-xs md:text-sm font-medium tracking-wide rounded-full transition-all duration-200 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-sm hover:shadow"
                  style={{
                    padding: '0.55rem 1.25rem',
                    minHeight: '38px',
                    lineHeight: '1',
                  }}
                >
                  <Plus size={15} className="shrink-0 text-white" style={{ strokeWidth: 2.5 }} />
                  <span>Bhajan</span>
                </button>
                <button
                  onClick={() => setShowChangePassword(true)}
                  className="text-[#6B1A1A] hover:text-[#4A1010] text-xs font-sans font-semibold px-2.5 py-1.5 transition-colors cursor-pointer"
                >
                  Password
                </button>
                <button
                  onClick={handleLogout}
                  className="text-[#9B8B8B] hover:text-[#6B1A1A] text-xs font-sans font-medium px-2 py-1.5 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLogin(true)}
                className="bg-[#6B1A1A] hover:bg-[#4A1010] text-white font-sans text-xs md:text-sm font-medium tracking-wide rounded-full transition-all duration-200 flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  padding: '0.65rem 1.6rem',
                  minHeight: '42px',
                  lineHeight: '1',
                }}
              >
                <User size={15} className="shrink-0 text-white" style={{ strokeWidth: 2 }} />
                <span>Sign in</span>
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 text-[#6B1A1A] hover:bg-[#6B1A1A]/5 rounded-full transition-colors cursor-pointer"
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenu && (
          <div className="md:hidden border-t border-[#6B1A1A]/10 bg-[#F2EBE0] px-6 py-6 space-y-4 animate-fadeIn">
            <MobileNavLink href="/" label="Discover" />
            <MobileNavLink href="/#lyrics" label="Lyrics" />
            <MobileNavLink href="https://youtube.com/@vibewithkrishna-z4z" label="YouTube" />
            <div className="pt-2">
              {isAdmin ? (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => setShowAddSong(true)}
                    className="w-full bg-[#6B1A1A] hover:bg-[#4A1010] text-white py-2.5 rounded-full font-medium text-xs flex items-center justify-center gap-1.5"
                  >
                    <Plus size={15} />
                    <span>Add New Bhajan</span>
                  </button>
                  <button
                    onClick={() => setShowChangePassword(true)}
                    className="w-full border border-[#6B1A1A]/20 text-[#6B1A1A] py-2.5 rounded-full font-medium text-xs"
                  >
                    Change Password
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-[#9B8B8B] py-2 font-medium text-xs"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowLogin(true)}
                  className="w-full bg-[#6B1A1A] hover:bg-[#4A1010] text-white rounded-full font-medium text-xs md:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  style={{
                    padding: '0.65rem 1.6rem',
                    minHeight: '42px',
                    lineHeight: '1',
                  }}
                >
                  <User size={16} />
                  <span>Sign in</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Modals */}
      {showChangePassword && <ChangePassword close={() => setShowChangePassword(false)} />}
      {showLogin && <Login close={() => setShowLogin(false)} />}
      {showAddSong && <AddSong close={() => setShowAddSong(false)} />}
    </>
  );
};

const NavLink = ({ href, label, active = false, external = false }) => (
  <a
    href={href}
    target={external ? "_blank" : undefined}
    rel={external ? "noreferrer" : undefined}
    className={`font-sans text-sm tracking-wide transition-colors relative py-1 ${
      active ? 'text-[#4A1010] font-semibold' : 'text-[#6B5D5D] hover:text-[#4A1010]'
    }`}
  >
    {label}
    {active && (
      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#C07A2B]" />
    )}
  </a>
);

const MobileNavLink = ({ href, label }) => (
  <a
    href={href}
    className="block text-sm text-[#6B5D5D] hover:text-[#4A1010] py-1 font-sans"
  >
    {label}
  </a>
);

export default Navbar;