# Calendar: who is out, events and closures

A **calendar event** is time someone is away, busy or free: a person's own (a vacation, a visit), or one on a shared **calendar** (trade shows, audits) or a closures calendar (company holidays). Its `show_as` is `away`, `busy` or `free`, and its attendees are the seats whose time it is. An event on an active closures calendar puts everyone in its organization away (every organization's, when the calendar names none). Of a private event, everyone but its organizer and attendees sees only when it is, who it is for, and whether it shows them away, busy or free: its title reads `Away`, `Busy` or `Free`, its `attendees` stay, its organizer, calendar, notes, location, company and record are null, and `withheld` is true.

Every path below is under `/api/v1`.

## Who is out Friday

`GET /calendar_items?from=2026-12-18&to=2026-12-18&show_as[]=away`

`calendar_items` reads one range of days, both bounds required and 92 days at most, each item an event touching it with its days (`starts_on`, `ends_on`, an all-day event's last day included) or instants (`starts_at`, `ends_at`, `time_zone`). An item's `show_as` is how it takes people's time, so a closures event reads `away` whatever it says, and `show_as[]=away` finds both. Who is out is each item's `attendees`, and on a closures item everyone in its organization. To ask about particular people, add `attendee[]=<membership uuid>` or `team[]=<team uuid>`: those keep the events they attend and their organization's closures.

## Block Thursday for the AS9120 audit for Priya and Chris

Find each seat's uuid (`GET /memberships?q=Priya`), then:

```
POST /calendar_events                  Idempotency-Key: <a key of your own>
{ "title": "AS9120 audit", "all_day": true, "starts_on": "2026-12-17", "ends_on": "2026-12-17",
  "show_as": "busy", "attendee_uuids": ["<Priya's membership uuid>", "<Chris's membership uuid>"] }
```

`attendee_uuids` is the whole list of whose time it is; left out, the maker attends. For part of a day, send `starts_at`, `ends_at` and `time_zone` (`America/Chicago`) in place of the days. An event about a record names it by `record_type` and `record_uuid` (`"record_type": "purchase_order"`); one on a shared calendar names it by `calendar_uuid` (`GET /calendars`).

## Add a vacation for a colleague

```
POST /calendar_events                  Idempotency-Key: <a key of your own>
{ "title": "Vacation", "all_day": true, "starts_on": "2026-12-21", "ends_on": "2026-12-23",
  "show_as": "away", "attendee_uuids": ["<their membership uuid>"] }
```

You are its organizer, and its organizer, an attendee or an administrator may change it: `PATCH /calendar_events/{uuid}` with the days that moved, or `attendee_uuids` to replace who attends; `DELETE /calendar_events/{uuid}` removes it. Anyone else is refused (`not_allowed`), as the event's `actions` say. `"private": true` shows everyone else only that they are away. Closures calendars are written by those who manage settings.
