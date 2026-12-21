"use client";

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => {
        window.location.href = "/login";
      }}
      className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    >
      Log out
    </button>
  );
}