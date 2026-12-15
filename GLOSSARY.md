# Kreacon

Kreacon is the platform for running creative competitions as timed **Events**. A **User** submits **Entries** in **Categories**, casts **Votes**, and adds **Reactions**.

## Language

### Contest

**Event**:
A dated creative contest with a window for submitting **Entries** and a window for **Votes**.
_Avoid_: competition, party, showcase, LAN party, demoparty

**Started**:
An **Event** whose submissions window has opened. A **Started** **Event** can no longer have a **Category** removed from it.
_Avoid_: live, running, open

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
Proof that a **User** may submit an **Entry** in an **Event**.
_Avoid_: booking, purchase, attendee pass, booking number

**License**:
The grant under which an **Entry** may be shown and reused.
_Avoid_: copyright, CC, terms

**Prize**:
A ranked award for a **Category** in an **Event**.
_Avoid_: jackpot, payout

**Rule**:
A constraint on an **Event**, or on a **Category** in an **Event**.
_Avoid_: policy, terms

### People

**User**:
A person with an identity on Kreacon.
_Avoid_: member, creator, author, participant, attendee

**Admin**:
A **User** who can moderate **Entries** and manage **Events**.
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
A **User**'s ranking signal on one **Entry**. A **User** does not **Vote** on their own **Entry**.
_Avoid_: rate, rating

**Reaction**:
An emoji a **User** places on an **Entry**.
_Avoid_: love, like
