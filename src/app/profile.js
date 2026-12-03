"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";

const initials = (name = "You") => name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

export default function ProfilePage({ user, onSave, onSignOut }) {
  const [name, setName] = useState(user.user_metadata?.full_name || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const result = await onSave(name.trim());
    setSaving(false);
    setMessage(result.error ? result.error : "Profile updated.");
  }
  return (
    <div className="profile-page">
      <div className="profile-page-heading">
        <span className="eyebrow">YOUR ACCOUNT</span>
        <h1>Profile</h1>
        <p>Manage the details connected to your Daymark space.</p>
      </div>
      <section className="profile-settings-card">
        <div className="profile-hero">
          <span className="profile-large-avatar">
            {initials(name || user.email)}
          </span>
          <div>
            <h2>{name || user.email.split("@")[0]}</h2>
            <p>{user.email}</p>
          </div>
        </div>
        <form onSubmit={submit} className="profile-form">
          <h3>Account details</h3>
          <label className="field-label">
            Display name
            <input
              value={name}
              maxLength={80}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
          </label>
          <label className="field-label">
            Email address
            <input value={user.email || ""} readOnly aria-readonly="true" />
          </label>
          {message && (
            <p
              className={
                message === "Profile updated."
                  ? "profile-success"
                  : "auth-error"
              }
            >
              {message}
            </p>
          )}
          <div className="profile-form-actions">
            <button
              className="button button-primary"
              disabled={saving || !name.trim()}
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              className="button button-quiet profile-signout"
              onClick={onSignOut}
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
