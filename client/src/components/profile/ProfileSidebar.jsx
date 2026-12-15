import React from 'react';

export default function ProfileSidebar({ activeTab, setActiveTab, setSelectedOrder, setPage }) {
  const tabs = [
    { id: 'orders', label: 'My Orders', short: 'Orders' },
    { id: 'track', label: 'Track Order', short: 'Track' },
    { id: 'account', label: 'Account Settings', short: 'Settings' },
  ];

  const selectTab = (id) => {
    setActiveTab(id);
    setSelectedOrder(null);
    if (id === 'orders') setPage(1);
  };

  return (
    <aside className="w-full md:w-[240px] shrink-0 flex flex-col gap-3 md:sticky md:top-24">
      {/* Mobile Segmented Tabs */}
      <nav className="md:hidden grid grid-cols-3 gap-1 p-1 rounded-full bg-[#f5f5f3] border border-black/[0.08]" aria-label="Profile navigation">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={`h-10 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                isActive ? 'bg-[#0e0e0e] text-white' : 'text-[#6e6e6e] hover:text-[#0a0a0a]'
              }`}
            >
              {tab.short}
            </button>
          );
        })}
      </nav>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col gap-3">
        <div className="rounded-[18px] bg-white border border-black/[0.08] p-3.5 flex flex-col gap-1">
          <span className="text-[10.5px] uppercase tracking-[0.12em] text-[#6e6e6e] font-semibold px-2.5 py-1.5">
            Navigation
          </span>

          <nav className="flex flex-col gap-1" aria-label="Profile navigation">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`w-full h-11 px-4 rounded-xl text-left text-[13px] font-medium transition-colors flex items-center justify-between cursor-pointer ${
                    isActive
                      ? 'bg-[#0e0e0e] text-white'
                      : 'bg-transparent text-[#6e6e6e] hover:bg-[#f5f5f3] hover:text-[#0a0a0a]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={isActive ? 'text-white' : 'text-transparent'}>→</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
}
