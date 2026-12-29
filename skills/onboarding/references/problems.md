# Problems

Every refusal is RFC 9457 `application/problem+json`; its `type` is one of these, the stable code to branch on.

- `user_agent_required` (400): The request carried no `User-Agent`
- `unknown_parameter` (400): The query named a parameter this operation does not take
- `unknown_expansion` (400): `expand[]` named a reference this record cannot inline
- `invalid_parameter` (400): A query parameter's value is malformed or outside its set: a bad instant, uuid, number or filter value
- `invalid_cursor` (400): The cursor is not one this list issued
- `cursor_mismatch` (400): The cursor was issued for another sort
- `unknown_field` (400): The body carried a field this create or update does not accept, or a read carried a body, which no read takes
- `invalid_body` (400): The body is not JSON, is not an object, or a part of it has the wrong shape
- `invalid_idempotency_key` (400): The `Idempotency-Key` is longer than 255 characters, or came from a session
- `unauthorized` (401): No bearer token was sent, or the token is unknown, expired, revoked, or asks for more than its seat now holds
- `forbidden` (403): The token may not do this: a write under a `read` token, or an admin's family without `admin`
- `account_cancelled` (403): The account the tenant belongs to has been cancelled, so its tenants answer nothing
- `user_terms_owed` (403): The browser's login has not accepted the latest major version of the user terms; a token never meets it
- `account_terms_owed` (403): The browser's seat is an owner's, and the account has not accepted the latest major version of its terms; a token never meets it
- `password_confirmation_required` (403): The browser's password was last confirmed more than two hours ago, or not since it signed in by a sign-in link
- `scan_lapsed` (403): The `Employee-Scan` token is unknown or more than ten minutes old, or the employee's PIN or standing changed since
- `not_entitled` (403): The tenant has no entitlement to a module the request needs, or the module is suspended and refuses writes: the module a whole family belongs to, or one that owns part of what an operation is asked, like a document template's own layout
- `channel_off` (403): The commerce channel the key is for is off, so the Commerce API answers it nothing
- `not_found` (404): No record with that uuid or handle is in this tenant, or no operation answers that path
- `not_acceptable` (406): `Accept` asked for something other than JSON
- `not_allowed` (409): The record's state refuses this write or verb, or a roster row other records use cannot be deleted
- `idempotency_key_reused` (409): The `Idempotency-Key` was already used with a different request
- `idempotency_key_in_flight` (409): The first request with this `Idempotency-Key` is still running
- `precondition_failed` (412): The record changed since the read whose `ETag` was sent in `If-Match`
- `validation_failed` (422): The record refused the values: each entry in `errors` has a `pointer` and a `code`
- `layout_failed` (422): The form's layout failed to compile against the record: `detail` says why, and `errors[].line` where in the layout
- `document_too_large` (422): The files the document prints, its trace documents among them, come to more than one render carries
- `summary_timed_out` (422): The summary ran past its time limit before it answered; the query is well formed but reads too many rows at once
- `sign_in_refused` (422): The email address and password match no login, or the sign-in link has expired or was already used
- `too_many_requests` (429): The token's or the tenant's rate ceiling is spent for this minute, or, where the request renders a document, the tenant's ceiling on renders, each preview and each publish check spending one
- `render_unavailable` (503): The service that renders documents did not answer; the layout is not at fault
- `print_node_unavailable` (503): PrintNode, which reaches the tenant's printers, did not answer, or turned down CorePilot's own key; the request is not at fault
- `email_unanswered` (503): The mail service took the email and gave no answer, so it may have been sent; the record keeps it, and it shows as sent once the mail service says so
