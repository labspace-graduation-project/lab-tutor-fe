# 007 - Connect password authentication forms to FastAPI

- Date: 2026-12-10
- Type: Milestone

## Summary

The Thai sign-in screen now supports password login and email-verified registration. Signed-in Google users can add password login by verifying a recovery email and confirming the same Google account.

## Context

FastAPI commit 2fe5380 added the password-account contract. The frontend uses the existing backend session, profile lookup, and logout for both sign-in methods.

## Outcome / Next steps

Browser checks covered signup, password login, Google sign-in and password setup with simulated responses. The browser also displayed the generic invalid-credentials error after a real FastAPI response. Configure SMTP and use an authorized Google test account and inbox to verify delivery and successful live account flows.
