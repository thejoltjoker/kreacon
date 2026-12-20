# Kreacon

Kreacon is the platform for running creative competitions as timed **Events**. A **User** submits **Entries** in **Categories**, casts **Votes**, and adds **Reactions**.

## Language

### Contest

**Event**:
A dated creative contest with a window for submitting **Entries** and a window for **Votes**.
_Avoid_: competition, party, showcase, LAN party, demoparty

**Duplicate**:
An **Admin** starting a new **Event** from an existing one. It carries over the name (with a `(copy)` suffix), tagline, description, **Rules** and **Categories** with their **Rules**. It does not carry over the dates, or anything a **User** produced (**Entries**, **Votes**, **Reactions**, **Tickets**) or **Prizes**.
_Avoid_: clone, create from

**Category**:
A named class of **Entries**, reused across **Events**.
_Avoid_: compo, event-category, contest class

**Entry**:
A **User**'s work in one **Category** of one **Event**, held with a **Ticket**. A **User** has at most one **Entry** in a given **Category** of an **Event**.
_Avoid_: submission, work, creation

**Ticket**:
Proof that a **User** takes part in an **Event**: they may submit **Entries** and cast **Votes** in it. Obtained from a booking, an **Issue**, or a **Check-in**. An **Admin** can **Revoke** it, after which the **User** is treated as having no **Ticket** for that **Event** and cannot add one again, until an **Admin** restores it.
_Avoid_: booking, purchase, attendee pass, booking number

**Revoke**:
An **Admin** withdrawing a **User**'s **Ticket** for an **Event**. The **Ticket** is kept, and an **Admin** can restore it. While revoked, the **User** cannot submit **Entries** in that **Event** and their existing **Entries** there are hidden from everyone but them.
_Avoid_: delete, ban, cancel

**Issue**:
An **Admin** granting a **Ticket** to a **User** for an **Event** without external validation. Creates an active **Ticket** with a generated code, or restores a revoked one for the same **User** and **Event**.
_Avoid_: create ticket, assign, grant booking

**Check-in**:
Kreacon granting a **Ticket** to a signed-in **User** whose request comes from the **Event**'s venue network while the **Event** is running. It never restores a revoked **Ticket**.
_Avoid_: auto-ticket, network ticket, registration

**License**:
The grant under which an **Entry** may be shown and reused.
_Avoid_: copyright, CC, terms

**Screening**:
The continuous showing of an **Event**'s published **Entries**, one **Category** at a time, to an audience during the **Event**.
_Avoid_: party playback, show, compo show, playlist

**Export**:
A folder an **Admin** takes from a prepared **Screening**, holding its **Media**, cards and a timeline, so the **Screening** can be rebuilt in an editing program if the live showing fails.
_Avoid_: render, bundle, backup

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
The still image that represents an **Entry** in the gallery.
_Avoid_: thumbnail, cover, poster

**Proof**:
Evidence that the **User** made the **Entry**.
_Avoid_: archive, source files

### Feedback

**Vote**:
A **User**'s ranking signal on one **Entry**, cast while holding a **Ticket** for its **Event**. Every **Vote** counts the same, wherever it was cast.
_Avoid_: rate, rating

**Reaction**:
An emoji a **User** places on an **Entry**.
_Avoid_: love, like
