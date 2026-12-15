import React from 'react';

const inputClass =
  'w-full h-11 max-md:min-h-[44px] px-4 rounded-[12px] bg-[#f5f5f3] border border-transparent text-[14px] max-md:text-[16px] text-[#0a0a0a] focus:bg-white focus:border-[#0a0a0a] focus:outline-none transition-colors';
const labelClass = 'text-[11px] uppercase tracking-[0.08em] text-[#6e6e6e] font-medium';

export default function AccountSettings({
  accountFormData,
  setAccountFormData,
  accountMessage,
  accountError,
  updatingAccount,
  handleUpdateAccount,
}) {
  return (
    <div className="flex flex-col gap-6 max-w-xl">
      <div className="pb-4 border-b border-ink/10">
        <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
          Security &amp; Profile
        </span>
        <h2 className="text-[28px] font-semibold tracking-[-0.03em] text-ink mt-1">
          Account Settings
        </h2>
        <p className="text-[13px] text-ink-muted mt-1">
          Keep your member profile details up to date and update your security password.
        </p>
      </div>

      <form onSubmit={handleUpdateAccount} className="flex flex-col gap-5">
        {accountMessage && (
          <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-[13px]">
            {accountMessage}
          </div>
        )}
        {accountError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
            {accountError}
          </div>
        )}

        <label className="flex flex-col gap-1.5" htmlFor="accUsername">
          <span className={labelClass}>Member Username *</span>
          <input
            id="accUsername"
            type="text"
            required
            value={accountFormData.username}
            onChange={(e) => setAccountFormData((prev) => ({ ...prev, username: e.target.value }))}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5" htmlFor="accEmail">
          <span className={labelClass}>Registered Email *</span>
          <input
            id="accEmail"
            type="email"
            required
            value={accountFormData.email}
            onChange={(e) => setAccountFormData((prev) => ({ ...prev, email: e.target.value }))}
            className={inputClass}
          />
        </label>

        <div className="pt-4 border-t border-ink/10 flex flex-col gap-4">
          <div>
            <span className="text-[16px] font-semibold text-ink block">Password Update</span>
            <span className="text-[12px] text-ink-muted">Leave blank if you do not wish to change your password.</span>
          </div>

          <label className="flex flex-col gap-1.5" htmlFor="accCurrentPass">
            <span className={labelClass}>Current Password</span>
            <input
              id="accCurrentPass"
              type="password"
              value={accountFormData.currentPassword}
              onChange={(e) => setAccountFormData((prev) => ({ ...prev, currentPassword: e.target.value }))}
              placeholder="••••••••••••"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5" htmlFor="accNewPass">
            <span className={labelClass}>New Password (Min. 8 chars)</span>
            <input
              id="accNewPass"
              type="password"
              minLength={8}
              value={accountFormData.newPassword}
              onChange={(e) => setAccountFormData((prev) => ({ ...prev, newPassword: e.target.value }))}
              placeholder="••••••••••••"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5" htmlFor="accConfirmPass">
            <span className={labelClass}>Confirm New Password</span>
            <input
              id="accConfirmPass"
              type="password"
              minLength={8}
              value={accountFormData.confirmPassword}
              onChange={(e) => setAccountFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
              placeholder="••••••••••••"
              className={inputClass}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={updatingAccount}
          className="h-12 mt-2 rounded-[54px] bg-ink hover:bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-40"
        >
          {updatingAccount ? 'Saving Changes…' : 'Save Settings →'}
        </button>
      </form>
    </div>
  );
}
