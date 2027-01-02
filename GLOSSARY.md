# Kreacon

Kreacon is the platform for running creative competitions as timed **Events**. A **User** submits **Entries** in **Categories**, casts **Votes**, and adds **Reactions**.

## Language

### Contest

**Event**:
A dated creative contest with a window for submitting **Entries** and a window for **Votes**.
_Avoid_: competition, party, showcase, LAN party, demoparty

**Slug**:
The stable public URL key for an **Event** or **Category**. Set when the thing is created; renaming does not change it.
_Avoid_: path, URL segment, handle, permalink

**Started**:
An **Event** whose submissions window has opened (`submissionsOpenAt` has passed).
_Avoid_: live, ongoing, in progress

**Duplicate**:
An **Admin** starting a new **Event** from an existing one. It carries over the name (with a `(copy)` suffix), tagline, description, **Ticket required**, venue network, **Rules** and **Categories** with their **Rules**, and the **Screening**'s timings. It does not carry over the dates, the rest of the **Screening**, or anything a **User** produced (**Entries**, **Votes**, **Reactions**, **Tickets**) or **Prizes**.
_Avoid_: clone, create from

**Category**:
A named class of **Entries**, reused across **Events**.
_Avoid_: compo, event-category, contest class

**Entry**:
A **User**'s work in one **Category** of one **Event**, held with a **Ticket**. A **User** has at most one **Entry** in a given **Category** of an **Event**.
_Avoid_: submission, work, creation

**Ticket**:
Proof that a **User** takes part in an **Event**: they may submit **Entries** and cast **Votes** in it. Obtained from a booking, an **Issue**, or a **Check-in**; a booking added later replaces an **Issue** or **Check-in** origin on the same **Ticket**. An **Admin** can **Revoke** it, after which the **User** is treated as having no **Ticket** for that **Event** and cannot add one again, until an **Admin** restores it.
_Avoid_: booking, purchase, attendee pass, booking number

**Check-in**:
Kreacon granting a **Ticket** to a signed-in **User** with a verified email whose request comes from the **Event**'s venue network, between submissions opening and voting closing. It never restores a revoked **Ticket**.
_Avoid_: auto-ticket, network ticket, registration

**Ticket required**:
Whether a **User** must bring a **Ticket** before submitting an **Entry** in an **Event**. On by default. When off, Kreacon issues the **User** a **Ticket** itself when they submit their first **Entry** in that **Event**.
_Avoid_: free event, open event, ticketless, free for all

**Revoke**:
An **Admin** withdrawing a **User**'s **Ticket** for an **Event**. The **Ticket** is kept, and an **Admin** can restore it. While revoked, the **User** cannot submit **Entries** in that **Event** and their existing **Entries** there are hidden from everyone but them.
_Avoid_: delete, ban, cancel

**Issue**:
An **Admin** granting a **Ticket** to a **User** for an **Event** without external validation. Creates an active **Ticket** with a generated code, or restores a revoked one for the same **User** and **Event**.
_Avoid_: create ticket, assign, grant booking

**License**:
The grant under which an **Entry** may be shown and reused.
_Avoid_: copyright, CC, terms

**Screening**:
The continuous showing of an **Event**'s published **Entries**, one **Category** at a time, to an audience during the **Event**.
_Avoid_: party playback, show, compo show, playlist

**Export**:
A folder an **Admin** writes from a prepared **Screening** to rebuild it by hand in DaVinci Resolve: the **Entries**' files in order, card images, the **Screening** music and a timeline.
_Avoid_: bundle, download, render

**Prize**:
A ranked award for a **Category** in an **Event**. **Entries** are ranked by their number of **Votes**; an **Admin** breaks ties.
_Avoid_: jackpot, payout

**Rule**:
A constraint on an **Event**, or on a **Category** in an **Event**.
_Avoid_: policy, terms

### People

**User**:
A person with an identity on Kreacon.
_Avoid_: member, creator, author, participant, attendee

**Admin**:
A **User** who can moderate **Entries**, manage **Events**, and manage **Tickets**.
_Avoid_: superadmin, crew, moderator

### Work

**Media**:
The work that is the **Entry**.
_Avoid_: file, upload, asset

**Preview**:
The still image that represents an **Entry** in the gallery. Optional for audio **Entries**: an audio **Entry** without one has no artwork of its own, and a shared Kreacon visual stands in.
_Avoid_: thumbnail, cover, poster

**Recording**:
A video of an **Entry**'s **Media** running, for showing an **Entry** whose **Media** is an archive. An **Entry** has at most one.
_Avoid_: capture, demo video, playthrough

**Proof**:
Evidence that the **User** made the **Entry**.
_Avoid_: archive, source files

### Feedback

**Vote**:
A **User**'s ranking signal on one **Entry**, cast while holding a **Ticket** for its **Event**, or in an **Event** with **Ticket required** off. Every **Vote** counts the same, wherever it was cast.
_Avoid_: rate, rating

**Ranking**:
The order of **Entries** by audience support: most **Votes** first, then most **Votes** plus **Reactions**. **Entries** still level after both share a rank. Made per **Category**, and once across the whole **Event** for the **Audience Favorite**. A **Category** where no **Entry** has a **Vote** is listed but not ranked and has no rank-1 **Entry**, and there is no **Audience Favorite** until some **Entry** has a **Vote**.
_Avoid_: leaderboard, score

**Results**:
The **Ranking** of an **Event**'s **Entries** by **Category**, plus its **Audience Favorite**, once an **Admin** has **Published** it. Audience-based only: a **Prize** awarded by a jury is separate.
_Avoid_: winners, leaderboard, scoreboard

**Publish**:
An **Admin** making the **Results** of an **Event** visible to everyone. Possible only once voting has closed, and an **Admin** can undo it. Until then, **Vote** counts, ranks and winner marks are hidden from everyone but **Admins**.
_Avoid_: release, reveal, announce

**Audience Favorite**:
The **Entry** with the top overall **Ranking** in an **Event**, across all **Categories**.
_Avoid_: grand prize, overall winner

**Reaction**:
An emoji a **User** places on an **Entry**. A **User** can place as many as they like, the same emoji or another; only their latest stays on the **Entry**.
_Avoid_: love, like

### Status

**Notice**:
A message an **Admin** writes to tell **Users** the platform is having trouble. It has a level and a **Scope**, shows to everyone who reaches a page within its **Scope** while it is set, and does not stop anyone from submitting. Not tied to an **Event**. Only one **Notice** is set per **Scope** at a time; the earlier ones are kept as history.
_Avoid_: banner, alert, announcement, status message

**Scope**:
Where a **Notice** shows. The only **Scope** today is the submit page, where it appears above the steps. An app-wide **Scope** may follow.
_Avoid_: target, audience, placement
