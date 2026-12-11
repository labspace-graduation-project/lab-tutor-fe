# 006 - Review changes through pull requests

- Date: 2026-12-10
- Type: Agreement

## Summary

Start each feature or fix on a separate branch from the latest develop. Push the branch after checks pass and open a pull request into develop for the project owner to review.

## Context

The [previous agreement](002-commit-and-push-completed-work.md) established small, focused commits and separate commit and push steps. The team now requires review before changes enter the shared integration branch. Main is reserved for releases.

## Outcome / Next steps

Use lowercase branch names in type/short-description format. Include what changed, why, how to test it, and any related issue or documentation in the pull request. Report the branch and pull request link in one line and leave the pull request open. Open one release pull request from develop to main only after the project owner says the first version is ready.
