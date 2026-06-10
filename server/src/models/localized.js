import mongoose from 'mongoose';

/**
 * Factory for an embedded { kk, ru, en } localized-string field.
 * `requireKk` enforces the Kazakh value (default language per RK law).
 */
export function localized({ requireKk = false } = {}) {
  return new mongoose.Schema(
    {
      kk: { type: String, default: '', required: requireKk },
      ru: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    { _id: false },
  );
}
