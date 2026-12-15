import React from 'react';

export default function ProfileHero({ user, orders, paidOrders }) {
  return (
    <section className="bg-white border-b border-black/[0.08] py-6 sm:py-10 px-4 sm:px-6" aria-labelledby="profile-hero-title">
      <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-8">
        <div>
          <span className="text-[11px] uppercase tracking-[0.12em] font-medium text-[#6e6e6e] block mb-1.5">
            01 — Member Profile
          </span>
          <h1 id="profile-hero-title" className="font-display text-[32px] sm:text-[46px] font-medium tracking-[-0.04em] leading-[0.98] text-[#0a0a0a]">
            Your archive.
          </h1>
          <p className="text-[13.5px] sm:text-[14px] text-[#6e6e6e] mt-2 max-w-md">
            Signed in as <strong className="text-[#0a0a0a] font-medium">{user.email}</strong>.
          </p>
        </div>

        <div className="rounded-[16px] bg-[#f5f5f3] border border-black/[0.06] px-5 sm:px-7 py-4 sm:py-5 grid grid-cols-2 sm:inline-flex items-center gap-6 sm:gap-8 w-full md:w-auto shrink-0">
          <div>
            <span className="text-[10.5px] uppercase tracking-[0.08em] text-[#6e6e6e] font-semibold block">
              Total Orders
            </span>
            <strong className="font-display text-[26px] sm:text-[30px] font-medium text-[#0a0a0a] tabular-nums leading-none mt-1.5 block">
              {String(orders.length).padStart(2, '0')}
            </strong>
          </div>
          <div className="hidden sm:block w-px h-9 bg-black/10" />
          <div className="border-l sm:border-l-0 border-black/10 pl-5 sm:pl-0">
            <span className="text-[10.5px] uppercase tracking-[0.08em] text-[#6e6e6e] font-semibold block">
              Confirmed
            </span>
            <strong className="font-display text-[26px] sm:text-[30px] font-medium text-[#0a0a0a] tabular-nums leading-none mt-1.5 block">
              {String(paidOrders).padStart(2, '0')}
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}
