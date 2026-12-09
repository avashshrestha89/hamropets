# Scam warning audio player (pet pages)

Intent: one fixed spoken warning (MP3 supplied by the owner) on every pet page. It tells visitors that adoption on HamroPets is free, that anyone asking for adoption, transport or delivery money is a scammer, and to tap the report button below.

Goals: play/pause button inside the existing red ScamAlert box, directly above the "Report suspicious post" button. Spotify-like look, no browser controls, no download option, no autoplay, loads only on first tap.
Non-goals: new section, second report button, moving existing elements, audio for adopted pets, hard DRM.
Anti-goals: slowing the page on mobile data; exposing a visible download link.

Approach (only sensible one): custom player in components/ScamWarning.js using a hidden <audio preload="none" controlsList="nodownload">; file at public/audio/scam-warning.mp3 (mono, 64 kbps). Download is hidden, not impossible: the file address is visible in browser tools.
Owner's call: keep the report button where it is.
Shows only where ScamAlert already shows (pet pages that are not adopted).
