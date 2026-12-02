# Security policy

The current development line is the only supported line. When the repository is public, use GitHub private vulnerability reporting if available, or contact the maintainer privately through an established channel. Include the affected revision, impact, and remediation suggestions. Keep sensitive input out of public reports.

Every trace is untrusted data. The runner validates its shape and evaluates a fixed set of operators offline. It cannot execute an agent or establish that a supplied event is truthful. CLI inputs are bounded and real paths must stay inside the working directory. Browser output is escaped text and downloads are JSON. The production site uses a content security policy, first-party static assets, and no tracking.

Credential and email checks are heuristics. Contributors and reviewers must verify permission, redact sensitive material, and manually review changes before publication.
