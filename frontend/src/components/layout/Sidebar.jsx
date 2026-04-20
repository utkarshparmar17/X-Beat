import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { IoClose, IoChevronDown, IoChevronUp } from "react-icons/io5";
import { AiOutlineInfoCircle, AiOutlineFileText, AiOutlineQuestionCircle } from "react-icons/ai";

function Sidebar({ isSidebarOpen, toggleSidebar }) { 

  const [openSubMenu, setOpenSubMenu] = useState(null);

  // 🔥 GET USER FROM LOCALSTORAGE
  const user = JSON.parse(localStorage.getItem("user"));

  const toggleSubMenu = (menuName) => {
    setOpenSubMenu(openSubMenu === menuName ? null : menuName);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.reload();
  };

  const infoItems = [
    { 
      name: 'Help Center', 
      icon: <AiOutlineQuestionCircle />,
      subLinks: [
        { name: 'FAQs', path: '/faqs' },
        { name: 'Track Order', path: '/track' },
        { name: 'Cancel Order', path: '/cancel' },
        { name: 'Return Order', path: '/return' },
        { name: 'Warranty Info', path: '/warranty' },
      ]
    },
    { 
      name: 'Policies', 
      icon: <AiOutlineFileText />,
      subLinks: [
        { name: 'Return Policy', path: '/return-policy' },
        { name: 'Security', path: '/security' },
        { name: 'Sitemap', path: '/sitemap' },
        { name: 'Privacy Policy', path: '/privacy' },
        { name: 'Terms & Conditions', path: '/terms' },
      ]
    },
    { name: 'Company', path: '/about', icon: <AiOutlineInfoCircle /> },
  ];

  return (
    <>
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-[60] lg:hidden backdrop-blur-sm" 
          onClick={toggleSidebar} 
        />
      )}

      <div 
        className={`fixed top-0 left-0 h-full bg-[#0e0e0e] text-white z-[70] p-8 flex flex-col transition-transform duration-500 ease-in-out border-r border-zinc-900 w-80 lg:hidden
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        `}
      >
        {/* Close Button */}
        <button 
          onClick={toggleSidebar} 
          className="self-end text-3xl text-zinc-500 hover:text-red-600 mb-6"
        >
          <IoClose />
        </button>

        {/* 🔥 USER SECTION (NEW) */}
        <div className="mb-8 border-b border-zinc-800 pb-6">
          {user ? (
            <>
              <h2 className="text-lg font-bold">
                Hello {user.name}
              </h2>
              <p className="text-zinc-400 text-sm mb-3">
                Manage your orders
              </p>

              <button
                onClick={handleLogout}
                className="text-red-500 text-sm font-bold"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <h2 className="text-lg font-bold">
                Hello!
              </h2>
              <p className="text-zinc-400 text-sm mb-3">
                Access account and manage orders
              </p>

              <Link to="/login" onClick={toggleSidebar}>
                <button className="border px-4 py-2 text-sm">
                  LOGIN / SIGNUP
                </button>
              </Link>
            </>
          )}
        </div>

        {/* NAV */}
        <nav className="flex flex-col h-full overflow-y-auto">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 mb-6 italic">
              Support & Info
            </p>
            
            <div className="space-y-4">
              {infoItems.map((item) => (
                <div key={item.name}>

                  {item.subLinks ? (
                    <div>
                      <button 
                        onClick={() => toggleSubMenu(item.name)}
                        className="flex justify-between w-full text-sm font-bold uppercase text-zinc-400 py-2"
                      >
                        <div className="flex gap-3 items-center">
                          {item.icon}
                          {item.name}
                        </div>
                        {openSubMenu === item.name ? <IoChevronUp /> : <IoChevronDown />}
                      </button>

                      <div className={`${openSubMenu === item.name ? 'block' : 'hidden'} pl-6`}>
                        {item.subLinks.map((sub) => (
                          <Link
                            key={sub.name}
                            to={sub.path}
                            onClick={toggleSidebar}
                            className="block text-sm text-zinc-500 py-1"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <Link 
                      to={item.path} 
                      onClick={toggleSidebar}
                      className="flex gap-3 items-center text-sm text-zinc-400 py-2"
                    >
                      {item.icon}
                      {item.name}
                    </Link>
                  )}

                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-zinc-900">
            <p className="text-xs text-zinc-600">
              X-Beat Version 1.0
            </p>
          </div>
        </nav>
      </div>
    </>
  );
}

export default Sidebar;