# Events without Ticket required still issue Tickets

When an Event has **Ticket required** off, Kreacon issues the User a Ticket itself, in the same transaction as their first Entry in that Event. It does not let Entries exist without a Ticket. This keeps the rule that every Entry is held with a Ticket. Revoke, Entry visibility and participant counts all hang off that rule, so they keep working with no special case for these Events.

## Considered Options

- **Nullable `ticketId` on Entries**: rejected. Visibility, participant counts and Revoke would each need a second path, and an Admin would have no way to withdraw a User from an Event without Tickets.
- **Issue a Ticket when the User clicks "Join"**: rejected. It adds a step for the User, and participant counts would include Users who never submit.
- **Assign a Ticket to every User on sign-up**: this is what Kreacon did for Beacon 2026, with the Event name hard-coded. Dropped because it only worked for one Event and created Tickets for Users who never took part.
