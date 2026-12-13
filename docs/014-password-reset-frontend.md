# 014 - Forgot and reset password screens

- Date: 2026-12-13
- Type: Milestone

## Summary

Students can request a reset link from the password sign-in screen and set a new password on `/reset-password`.

## Context

The backend already implements `/auth/password/forgot` and `/auth/password/reset`, and its email links to `/reset-password?token=…`. The page sends no referrer because the token is in the URL.

## Outcome / Next steps

Checked with browser test responses. Delivery and reset with a real inbox still need SMTP in the backend. A link Google screen is not built: the profile response does not say whether an account already has Google linked.
