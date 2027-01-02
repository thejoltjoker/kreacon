# WCAG 2.2 and form-submit loading, busy, and double-submit indication

Research notes for [Kreacon issue 333](https://github.com/thejoltjoker/kreacon/issues/333). These notes do not change application code and do not record a product decision.

## Question

What do WCAG guidelines require or recommend when a website form is submitting and:

- the user needs an indication that something is happening,
- the submit control should not accept another submit, and
- the page should communicate a busy or loading state?

The issue reports that registering a new account gives no indication that the site is doing anything. The reporter asked that the button disable and/or show a spinner, and that the user not be able to submit multiple times.

The currently chosen visual pattern, not yet production, is:

- The submit button stays visible, keeps its label (for example "Register"), and is disabled while the request is in flight.
- A spinner plus status text (for example "Creating your User...") appears below the button.
- The form fields are disabled while submitting.
- The status appears immediately when submit starts, and stays until the request finishes, fails, or the page navigates away.

Also in scope, because the product is deciding how far this pattern goes:

- Other form submits (log in, password reset, profile update, vote, reaction, admin saves).
- Whether status text is required or a spinner alone is enough.
- Disabled controls versus `aria-disabled` versus `aria-busy`.
- Live regions and status messages.
- Timing: showing the indicator immediately versus delaying it.
- Double-submit prevention.
- Focus: whether focus should move, stay on the button, or stay where it was.
- Contrast and motion (spinner animation, `prefers-reduced-motion`).
- Color-only indication.

## How to read these notes

WCAG 2.2 success criteria are the normative requirements. The W3C states that the main content of WCAG 2.2 is normative, and that Understanding pages, techniques, examples, and notes are informative ([WCAG 2.2, Interpreting Normative Requirements](https://www.w3.org/TR/WCAG22/#interpreting-normative-requirements)).

Techniques are informative and are not required. Meeting a success criterion does not depend on using a published technique ([Understanding Techniques for WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/understanding-techniques.html)).

This file separates three layers:

1. **Required** — normative WCAG 2.2 success-criterion text.
2. **Advised** — Understanding intent, examples, sufficient or advisory techniques, and failure techniques. These help interpret or satisfy a criterion. They do not add extra conformance requirements.
3. **Not decided by WCAG** — design choices WCAG leaves open, provided the success criteria that do apply are met.

WAI-ARIA 1.2 and the HTML Living Standard are cited only as supporting sources, where a WCAG technique depends on an ARIA attribute or role, or on native HTML `disabled` behavior. They are not WCAG success criteria.

Conformance target assumed for mapping: WCAG 2.2 Level AA, which includes all Level A and Level AA criteria ([WCAG 2.2 Conformance](https://www.w3.org/TR/WCAG22/#conformance)). Level AAA criteria are noted where they apply and are not treated as AA requirements.

## Short answer

WCAG 2.2 has **no success criterion that requires** a loading spinner, status text, a disabled submit button, or double-submit prevention as such.

What WCAG **does** require, once the page shows a waiting state or changes control state, is that:

- information conveyed by presentation is available programmatically or in text (1.3.1, Level A);
- non-text content that conveys information has a text alternative (1.1.1, Level A);
- color is not the only visual means of conveying that information (1.4.1, Level A);
- text and meaningful graphics meet contrast minima, with an exception for inactive controls (1.4.3 and 1.4.11, Level AA);
- a status message that appears without taking focus can be programmatically determined so assistive technologies can present it (4.1.3, Level AA);
- control name, role, and state, including disabled state, are programmatically determinable (4.1.2, Level A);
- if submit fails because of an input error, the error is described in text (3.3.1, Level A);
- motion started by the user's submit can be disabled at Level AAA unless it is essential (2.3.3).

WCAG 4.1.3 Understanding states that the criterion does **not** force authors to generate new status messages. It requires that **when** status messages are displayed, they are programmatically identified ([Understanding 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)).

## Scope across Kreacon forms

WCAG success criteria apply to web pages and to complete processes. They do not name Register, Log in, password reset, profile update, vote, reaction, or admin save as separate cases.

If a form stays on the same page while a request is in flight and the page adds a waiting indication, the same criteria apply to that waiting indication. If a native submit navigates away immediately, the waiting-state indication may be the user agent's own loading UI rather than authored content. WCAG 4.1.3 excludes changes of context, including going to a new page ([Understanding 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html); [status message definition](https://www.w3.org/TR/WCAG22/#dfn-status-message)).

G199 gives an account-registration example of success feedback after submit: "Registration was successfully submitted" ([G199](https://www.w3.org/WAI/WCAG22/Techniques/general/G199)). That technique is about feedback after success. It is advisory for 3.3.1, 3.3.3, and 3.3.4, and sufficient for 4.1.3 only when combined with ARIA22.

3.3.4 Error Prevention (Legal, Financial, Data), Level AA, applies to pages that cause legal commitments or financial transactions, modify or delete user-controllable data, or submit test responses. Understanding 3.3.4 states that the intent is to prevent mass loss of data, and that it is **not** the intent to require confirmation for each save or for simple creation or editing of records ([Understanding 3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)). Account creation, login, a vote, or a reaction is therefore not automatically in 3.3.4 scope. An admin action that deletes a record can be. WCAG does not classify each Kreacon form; that classification depends on what the submission does.

## Criterion-by-criterion findings

### 1.1.1 Non-text Content (Level A)

**Required.** "All non-text content that is presented to the user has a text alternative that serves the equivalent purpose," with listed exceptions. Pure decoration may be implemented so assistive technology can ignore it ([WCAG 2.2, 1.1.1](https://www.w3.org/TR/WCAG22/#non-text-content); [Understanding 1.1.1](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html)).

**Applies when** a spinner, busy icon, or other graphic is the waiting indication, or is part of it. Understanding 4.1.3 says that where an icon indicates a status message, the information is surfaced through 1.1.1 text alternatives **and** 4.1.3's requirement to supply an appropriate role ([Understanding 4.1.3, Non-textual status content](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)).

**Advised.** If visible status text already conveys the same waiting information, the spinner can be treated as decorative and hidden from assistive technology, which is the decoration exception in 1.1.1. WCAG does not require that split; it requires an equivalent purpose.

**F20** is a failure of 1.1.1 and 4.1.2 when non-text content changes and the text alternative is not updated ([F20](https://www.w3.org/WAI/WCAG22/Techniques/failures/F20)). Relevant if a button's only content becomes a spinner image and the accessible name is not updated.

### 1.3.1 Info and Relationships (Level A)

**Required.** "Information, structure, and relationships conveyed through presentation can be programmatically determined or are available in text" ([WCAG 2.2, 1.3.1](https://www.w3.org/TR/WCAG22/#info-and-relationships); [Understanding 1.3.1](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)).

**Applies when** the visual layout conveys that the form is busy, that the submit button is unavailable, or that the status text belongs to this form. Those relationships need to be programmatically determinable or available in text. A visible "Creating your User..." string already puts the waiting information in text for sighted users. 1.3.1 still cares that structure implied by placement is available when presentation changes.

**Does not replace 4.1.3.** 1.3.1 is about information and relationships. Announcing a status change without moving focus is 4.1.3.

**Advised, not required for this criterion.** ARIA1 `aria-describedby` is listed as advisory for 1.3.1 ([Understanding 1.3.1](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)). Associating the status text with the form or button can help, and is not named as a 1.3.1 requirement.

### 1.3.2 Meaningful Sequence (Level A)

**Required.** "When the sequence in which content is presented affects its meaning, a correct reading sequence can be programmatically determined" ([WCAG 2.2, 1.3.2](https://www.w3.org/TR/WCAG22/#meaningful-sequence); [Understanding 1.3.2](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html)).

**Applies** if CSS places the spinner and status text so that the reading order no longer matches the meaning (for example, status that visually belongs to the Register button but is read much later or earlier). Placing the status immediately after the button in both visual and DOM order is one way to keep sequence meaningful. WCAG does not require that placement.

### 1.3.3 Sensory Characteristics (Level A)

**Required.** "Instructions provided for understanding and operating content do not rely solely on sensory characteristics of components such as shape, color, size, visual location, orientation, or sound" ([WCAG 2.2, 1.3.3](https://www.w3.org/TR/WCAG22/#sensory-characteristics); [Understanding 1.3.3](https://www.w3.org/WAI/WCAG22/Understanding/sensory-characteristics.html)).

**Applies only if** the page gives an instruction that identifies the busy state only by appearance or location, such as "wait for the circle below." The chosen pattern's status text does not rely on that kind of instruction. A spinner with no text instruction does not by itself fail 1.3.3; 1.3.3 is about instructions.

### 1.4.1 Use of Color (Level A)

**Required.** "Color is not used as the only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element" ([WCAG 2.2, 1.4.1](https://www.w3.org/TR/WCAG22/#use-of-color); [Understanding 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)).

**Applies when** busy, disabled, or "working" is shown only by a color change, for example greying the button with no other visible cue, or a color-only spinner.

**Advised.** G14: information conveyed by color differences is also available in text ([G14](https://www.w3.org/WAI/WCAG22/Techniques/general/G14)). Understanding 1.4.1 also treats a lightness difference of at least 3:1 as an additional visual distinction, except where the user must identify a specific hue.

The chosen pattern uses a disabled button, a spinner, and status text. That combination is more than color. Keeping the label "Register" while disabling is a visible change of operability only if the disabled appearance is itself distinguishable by more than color. Native disabled styling is a user-agent presentation; Understanding 1.4.11 notes that inactive controls are exempt from non-text contrast, and Understanding 1.4.3 exempts text in inactive components from text contrast. Those contrast exceptions do not cancel 1.4.1 if color is still the only cue that the control is inactive.

### 1.4.3 Contrast (Minimum) (Level AA)

**Required.** Text and images of text need a contrast ratio of at least 4.5:1, or 3:1 for large text. "Text or images of text that are part of an inactive user interface component ... have no contrast requirement" ([WCAG 2.2, 1.4.3](https://www.w3.org/TR/WCAG22/#contrast-minimum); [Understanding 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).

**Applies to** the status text "Creating your User..." and to the enabled button label before submit. The status text is not part of an inactive component, so 4.5:1 applies unless it is large text.

**Inactive exception.** Understanding 1.4.3: "User Interface Components that are not available for user interaction (e.g., a disabled control in HTML) are not required to meet contrast requirements." The example is a submit button that cannot be activated yet ([Understanding 1.4.3, Inactive User Interface Components](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)). A disabled Register button and disabled fields therefore have no 1.4.3 contrast requirement while they remain disabled. The Understanding page also says it would still be beneficial for people to discern inactive controls, and that a one-size-fits-all disabled presentation has been hard to establish. That sentence is advice, not a requirement.

### 1.4.4 Resize Text (Level AA)

**Required.** Except for captions and images of text, "text can be resized without assistive technology up to 200 percent without loss of content or functionality" ([Understanding 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)).

**Applies** to the status text and the button label. Failure F69 is when resizing up to 200 percent clips, truncates, or obscures text, images, or controls ([Understanding 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)).

### 1.4.10 Reflow (Level AA)

**Required.** Content can be presented without loss of information or functionality, and without two-dimensional scrolling, at a width equivalent to 320 CSS pixels, with listed exceptions ([WCAG 2.2, 1.4.10](https://www.w3.org/TR/WCAG22/#reflow); [Understanding 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)).

**Applies** to the loading state as well as the idle form. Status text and the spinner must remain available at that width without loss of the waiting information.

### 1.4.11 Non-text Contrast (Level AA)

**Required.** Visual information required to identify user interface components and states, and parts of graphics required to understand the content, need at least 3:1 against adjacent colors, "except for inactive components or where the appearance of the component is determined by the user agent and not modified by the author" ([WCAG 2.2, 1.4.11](https://www.w3.org/TR/WCAG22/#non-text-contrast); [Understanding 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)).

**Applies to** a spinner or other graphic if that graphic is required to understand that the form is busy. Understanding 1.4.11: if a graphic is needed to understand content or functionality, it should be perceivable without contrast-enhancing assistive technology. If the same waiting information is also in visible status text, the spinner may not be "required for understanding," which is the Understanding test for graphical objects ([Understanding 1.4.11, Required for understanding](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)).

**Inactive exception.** Disabled HTML controls are inactive and are not required to meet 1.4.11 ([Understanding 1.4.11, Inactive User Interface Components](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)).

Focus indicators remain in scope of 1.4.11 in combination with 2.4.7, except where the user agent determines the appearance and the author does not modify it ([Understanding 1.4.11, Relationship with Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)).

### 2.1.1 Keyboard (Level A)

**Required.** "All functionality of the content is operable through a keyboard interface without requiring specific timings for individual keystrokes," with a path-dependent exception ([Understanding 2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)).

**Applies** to starting submit from the keyboard. Understanding 2.1.1 notes that a search form can pass even if the submit button is pointer-only, when keyboard users can submit with Enter in the field. That example is about idle submit, not about the loading state.

While controls are disabled, they are not operable. 2.1.1 does not require disabled controls to remain operable. After a failed request, submit and fields need to be operable again if the user must correct and resubmit.

### 2.2.1 Timing Adjustable (Level A)

**Required.** For each time limit set by the content, the user can turn it off, adjust it, or extend it, unless a listed exception applies ([WCAG 2.2, 2.2.1](https://www.w3.org/TR/WCAG22/#timing-adjustable); [Understanding 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)).

**Does not apply** to the ordinary duration of a network request. Understanding 2.2.1: time limits set by the user agent or by factors intrinsic to the Internet are not under the author's control.

**Applies if** the content itself imposes a time limit, for example unlocking the form or hiding the busy state after a fixed timeout while the request is still running, or removing an error or success message before the user can use it and no other means of getting that information exists. Understanding 2.2.1: if the user has no other means of discovering the same information, a disappearing message needs to meet this criterion.

The chosen pattern keeps status until the request finishes, fails, or the page navigates away. That design does not by itself create a content-set time limit.

### 2.2.2 Pause, Stop, Hide (Level A)

**Required.** For moving, blinking, or scrolling information that (1) starts automatically, (2) lasts more than five seconds, and (3) is presented in parallel with other content, there is a mechanism to pause, stop, or hide it unless the movement is essential ([WCAG 2.2, 2.2.2](https://www.w3.org/TR/WCAG22/#pause-stop-hide); [Understanding 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)).

**"Starts automatically."** Understanding 2.2.2: "starts automatically" broadly refers to animations that are not the direct result of a user's intentional activation, "for example, selecting a link or button" ([Understanding 2.2.2, Intent](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)). A spinner that starts because the user activated Register is a direct result of that activation. On that reading, the moving-content clause of 2.2.2 does not apply to that spinner.

**Essential preload note.** Normative Note 4: "An animation that occurs as part of a preload phase or similar situation can be considered essential if interaction cannot occur during that phase for all users and if not indicating progress could confuse users or cause them to think that content was frozen or broken" ([WCAG 2.2, 2.2.2 Note 4](https://www.w3.org/TR/WCAG22/#pause-stop-hide)). A form submit that disables interaction for everyone is a similar situation. This note can matter if a later reading treats the spinner as starting automatically.

**Parallel content.** Understanding 2.2.2 gives a loading-animation example that is the only content on the page, so no pause mechanism is needed even past five seconds. A spinner beside a still-visible form is presented in parallel with other content, so that "only content" example does not describe this pattern ([Understanding 2.2.2, A loading animation](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)).

**Five-second rule** matters only if the moving content is in scope. A request that finishes in under five seconds would also fall outside the moving-content clause even if the spinner were treated as automatic.

**Auto-updating** is a separate clause. A spinner that loops is moving content, not auto-updating text, unless the status text itself changes on a timer.

### 2.2.4 Interruptions (Level AAA)

**Required at AAA.** "Interruptions can be postponed or suppressed by the user, except interruptions involving an emergency" ([Understanding 2.2.4](https://www.w3.org/WAI/WCAG22/Understanding/interruptions.html)).

**Not an AA requirement.** A polite status announcement of a user-requested submit is a response to the user's action, not an unsolicited interruption of the kind this criterion targets. WCAG does not discuss form-submit spinners on this page.

### 2.3.1 Three Flashes or Below Threshold (Level A)

**Required.** Pages do not contain anything that flashes more than three times in any one-second period, or the flash is below the general flash and red flash thresholds ([Understanding 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)).

**Applies** to the spinner only if it flashes in the WCAG sense: opposing luminance changes that meet the flash definition. A typical rotating or fading spinner is usually motion or blinking, not flashing. Understanding 2.2.2 distinguishes blinking (distraction) from flashing (seizure risk). A spinner that strobes more than three times a second would need to meet 2.3.1. WCAG does not classify a particular spinner design.

### 2.3.3 Animation from Interactions (Level AAA)

**Required at AAA, not at AA.** "Motion animation triggered by interaction can be disabled, unless the animation is essential to the functionality or the information being conveyed" ([WCAG 2.2, 2.3.3](https://www.w3.org/TR/WCAG22/#animation-from-interactions); [Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)).

**Applies** to a spinner that starts because the user submitted the form. Understanding 2.3.3: this criterion applies when a user's interaction initiates non-essential animation. 2.2.2 is the criterion for animation the page starts automatically.

**Essential.** WCAG defines essential as: if removed, it would fundamentally change the information or functionality, and that information or functionality cannot be achieved in another conforming way ([Understanding 2.3.3 glossary](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)). No official page classifies a loading spinner as essential or non-essential. Status text can convey the waiting state without motion. That is an application of the definition, not a WCAG sentence about spinners.

**Sufficient techniques for 2.3.3.** C39 uses `prefers-reduced-motion` in CSS ([C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39)). SCR40 does the same from JavaScript ([SCR40](https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40)). Understanding 2.3.3 also allows avoiding unnecessary animation, or providing a control that turns non-essential animation off. `prefers-reduced-motion` is a sufficient technique, not the only conforming method, and it is not required for Level AA.

**Motion animation definition.** Addition of steps between conditions to create the illusion of movement. Changes of color, blurring, or opacity that do not change perceived size, shape, or position are not motion animation. The glossary errata note that the definition is being amended so that it does not exclude blurring ([Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html); [WCAG 2.2 glossary, motion animation](https://www.w3.org/TR/WCAG22/#dfn-motion-animation)).

### 2.4.3 Focus Order (Level A)

**Required.** "If a web page can be navigated sequentially and the navigation sequences affect meaning or operation, focusable components receive focus in an order that preserves meaning and operability" ([WCAG 2.2, 2.4.3](https://www.w3.org/TR/WCAG22/#focus-order); [Understanding 2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)).

**Applies** to the order of remaining focusable components while submitting, and after a failed submit when controls are enabled again. Understanding 2.4.3: this criterion does not specify what should or should not receive focus. It assesses the order in which elements receive focus. It does not prohibit moving focus programmatically, unless the resulting order fails to preserve meaning and operability.

**Does not decide** whether focus stays on the button, moves to the status, or stays where it was.

### 2.4.6 Headings and Labels (Level AA)

**Required.** "Headings and labels describe topic or purpose" ([Understanding 2.4.6](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html)).

**Applies** to the submit button label. The chosen pattern keeps "Register" while loading. If a design instead changes the visible label to "Creating..." or to a spinner with no text, the remaining label still needs to describe purpose. 2.4.6 does not require the label to stay unchanged.

### 2.4.7 Focus Visible (Level AA)

**Required.** "Any keyboard operable user interface has a mode of operation where the keyboard focus indicator is visible" ([WCAG 2.2, 2.4.7](https://www.w3.org/TR/WCAG22/#focus-visible); [Understanding 2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)).

**Applies** whenever a component has keyboard focus during or after submit. Understanding 2.4.7: the focus indicator must not be time limited.

**HTML supporting fact.** A disabled form control is not a focusable area: the focusable-area table requires that the element "is not actually disabled" ([HTML Living Standard, focusable areas](https://html.spec.whatwg.org/multipage/interaction.html#focusable-areas)). HTML also states that the only way an author can make an element non-focusable is by disabling it or making it inert ([HTML Living Standard, tabindex](https://html.spec.whatwg.org/multipage/interaction.html#the-tabindex-attribute)). If the focused Register button is given the HTML `disabled` attribute, it stops being focusable. WCAG 2.4.7 then applies to whatever component has focus next. The HTML pages fetched for this research do not state a single required destination for focus after the focused control becomes disabled. That destination was not verified from a primary source.

### 2.4.11 Focus Not Obscured (Minimum) (Level AA)

**Required.** "When a user interface component receives keyboard focus, the component is not entirely hidden due to author-created content" ([WCAG 2.2, 2.4.11](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum); [Understanding 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)).

**Applies** if a loading overlay, sticky status, or spinner layer can entirely hide the focused component. A status line that sits in normal flow below the button, without covering the focused control, does not by itself raise this issue.

### 2.5.3 Label in Name (Level A)

**Required.** "For user interface components with labels that include text or images of text, the name contains the text that is presented visually" ([WCAG 2.2, 2.5.3](https://www.w3.org/TR/WCAG22/#label-in-name); [Understanding 2.5.3](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)).

**Does not apply as a loading-specific rule** while the visible label stays "Register" and the accessible name still contains that text.

**Applies if** the visible label changes while loading, for example to "Creating..." or to a spinner. The accessible name must then contain the visible text. Understanding 2.5.3: the typical label for a button is the text inside the button. If the visible label is replaced by an unlabeled spinner, 2.5.3 may no longer have visible text to match, and 4.1.2 and 1.1.1 still require a name or text alternative for the control or graphic.

### 2.5.8 Target Size (Minimum) (Level AA)

**Required.** Pointer targets are at least 24 by 24 CSS pixels, with listed exceptions ([Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).

**Limited relevance.** A disabled button is not an active pointer target. The idle Register button still needs to meet 2.5.8. A spinner is not a target unless it is a control, such as a cancel button.

### 3.2.1 On Focus (Level A)

**Required.** "When any user interface component receives focus, it does not initiate a change of context" ([WCAG 2.2, 3.2.1](https://www.w3.org/TR/WCAG22/#on-focus); [Understanding 3.2.1](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html)).

**Does not apply** to submit activation or to disabling after submit. Those are not "receives focus" events. It would apply if focusing a field or the status text started submit or moved focus again.

### 3.2.2 On Input (Level A)

**Required.** "Changing the setting of any user interface component does not automatically cause a change of context unless the user has been advised of the behavior before using the component" ([WCAG 2.2, 3.2.2](https://www.w3.org/TR/WCAG22/#on-input); [Understanding 3.2.2](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html)).

**Understanding distinction.** Changing a setting includes checking a checkbox or entering text. Activating a link or a button is not changing a setting. Understanding 3.2.2 also says: "A button that becomes disabled when activated is changing its setting." And: "A button that submits a form and navigates the user to a new page is activating a control, not changing a setting" ([Understanding 3.2.2](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html)).

**Applies carefully.** Showing a spinner and status text without moving focus is a change of content, not a change of context. WCAG defines change of context as a change of user agent, viewport, focus, or content that changes the meaning of the page ([Understanding 3.2.2 glossary](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html)). If disabling the activated button causes focus to leave that button, that focus change is a change of context. Whether that sequence is "changing the setting" under 3.2.2 is suggested by the Understanding sentence about a button that becomes disabled when activated. WCAG does not publish a failure technique that names this exact submit-and-disable case. H32 and G80 are sufficient techniques for 3.2.2 when a submit button initiates a change of context ([H32](https://www.w3.org/WAI/WCAG22/Techniques/html/H32); [Understanding 3.2.2](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html)).

### 3.2.4 Consistent Identification (Level AA)

**Required.** "Components that have the same functionality within a set of web pages are identified consistently" ([Understanding 3.2.4](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html)).

**Applies** to repeated submit controls that users encounter as the same component, such as a site-wide control. Register, Log in, and Vote are different functions, so 3.2.4 does not require them to share one loading label. If the same Register control appears on more than one page, its identification should stay consistent. Understanding 3.2.4 does not require every form on the site to use the same busy pattern. Consistent identification of the same functionality is the requirement.

### 3.2.5 Change on Request (Level AAA)

**Required at AAA.** "Changes of context are initiated only by user request or a mechanism is available to turn off such changes" ([Understanding 3.2.5](https://www.w3.org/WAI/WCAG22/Understanding/change-on-request.html)).

**Not an AA requirement.** Navigation after a user-activated submit is a user request. An automatic redirect that is not requested would be in scope at AAA.

### 3.3.1 Error Identification (Level A)

**Required.** "If an input error is automatically detected, the item that is in error is identified and the error is described to the user in text" ([WCAG 2.2, 3.3.1](https://www.w3.org/TR/WCAG22/#error-identification); [Understanding 3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)).

**Applies if submit fails** because of an input error. Understanding 3.3.1: in an unsuccessful form submission, re-displaying the form with no hint that submission failed is not sufficient. The error must be indicated in text. Input error means required information omitted, or information outside the required format or allowed values.

**Does not cover** every failed request. A network failure or server error is not necessarily an "input error" under the WCAG definition. If the loading state ends and the form simply returns with no message, 3.3.1 may still be unmet when the failure was an automatically detected input error.

**When the wait ends.** The chosen pattern keeps status until the request finishes, fails, or the page navigates away. On failure, the busy status needs to give way to the error identification required by 3.3.1. WCAG does not prescribe the visual design of that handoff.

Understanding 4.1.3 lists "5 errors on page" after an unsuccessful form fill as a status-message example when the text is added without taking focus ([Understanding 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)).

### 3.3.2 Labels or Instructions (Level A)

**Required.** "Labels or instructions are provided when content requires user input" ([WCAG 2.2, 3.3.2](https://www.w3.org/TR/WCAG22/#labels-or-instructions); [Understanding 3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html)).

**Applies** to the form fields and to the submit control as a control that expects user action, in the ordinary sense of identifying purpose. Understanding 3.3.2: this criterion requires labels or instructions; correct association is 1.3.1; accessible name is 4.1.2.

**Does not require** a pre-submit instruction that the form will show a spinner. It also does not require status text as a substitute for field labels. While fields are disabled, their labels still need to remain available if the fields remain visible. Understanding 3.3.2 says labels or instructions need to be persistently available.

### 3.3.3 Error Suggestion (Level AA)

**Required.** If an input error is automatically detected and suggestions for correction are known, the suggestions are provided, unless that would jeopardize security or purpose ([Understanding 3.3.3](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)).

**Applies after a failed submit** when a correction is known, for example an email already registered if the product treats that as an input error and a correction is known. It does not require the loading indicator itself.

### 3.3.4 Error Prevention (Legal, Financial, Data) (Level AA)

See the scope section above. Double-submit prevention is not a 3.3.4 technique. 3.3.4 is about reversible, checked, or confirmed submissions for the listed high-consequence pages ([Understanding 3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)).

### 4.1.2 Name, Role, Value (Level A)

**Required.** For all user interface components, "the name and role can be programmatically determined; states, properties, and values that can be set by the user can be programmatically set; and notification of changes to these items is available to user agents, including assistive technologies" ([WCAG 2.2, 4.1.2](https://www.w3.org/TR/WCAG22/#name-role-value); [Understanding 4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)).

**Applies to** the submit button and fields when they become disabled, and when they become enabled again. The disabled state is a state change that assistive technologies need to be able to determine. Understanding 4.1.2: standard HTML controls meet this criterion when used according to specification.

**Supporting HTML.** The HTML `disabled` attribute makes a button, input, select, or textarea disabled. A disabled form control must prevent click events queued from user interaction from being dispatched on the element ([HTML Living Standard, disabled](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#attr-fe-disabled)). A disabled button or input is "actually disabled," which is used to determine focusability ([HTML Living Standard, disabled elements](https://html.spec.whatwg.org/multipage/semantics-other.html#disabled-elements)).

**Supporting WAI-ARIA, only because 4.1.2 says appropriate states are defined by specifications such as WAI-ARIA** ([Understanding 4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)):

- `aria-disabled`: "Indicates that the element is perceivable but disabled, so it is not editable or otherwise operable." "Disabled elements might not receive focus from the tab order." "In addition to setting the `aria-disabled` attribute, authors SHOULD change the appearance (grayed out, etc.) to indicate that the item has been disabled" ([WAI-ARIA 1.2, aria-disabled](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled)).
- `aria-busy`: "Indicates an element is being modified and that assistive technologies MAY want to wait until the modifications are complete before exposing them to the user." When true, assistive technologies MAY ignore changes until `aria-busy` becomes false ([WAI-ARIA 1.2, aria-busy](https://www.w3.org/TR/wai-aria-1.2/#aria-busy)).

WCAG 4.1.2 does not require `aria-disabled` or `aria-busy`. It requires that name, role, and state be programmatically determinable. Native HTML `disabled` is one accessibility-supported way to expose disabled state on HTML controls (H91, sufficient with G108 for 4.1.2) ([H91](https://www.w3.org/WAI/WCAG22/Techniques/html/H91)). ARIA5 is a sufficient technique for custom components that expose state with ARIA attributes ([ARIA5](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA5)).

**`aria-busy` is not a submit lock.** WAI-ARIA describes it as a hint that content is being modified. It does not say that `aria-busy` disables a control or blocks activation. Using `aria-busy` alone would not, by the ARIA definition, make the button inoperable.

**`aria-disabled` does not by itself use HTML's disabled click suppression.** ARIA says authors should change appearance, and that disabled elements might not receive focus. It does not say the host language will block clicks unless the author also prevents activation. WCAG does not choose between HTML `disabled` and `aria-disabled`.

### 4.1.3 Status Messages (Level AA)

**Required.** "In content implemented using markup languages, status messages can be programmatically determined through role or properties such that they can be presented to the user by assistive technologies without receiving focus" ([WCAG 2.2, 4.1.3](https://www.w3.org/TR/WCAG22/#status-messages); [How to Meet 4.1.3](https://www.w3.org/WAI/WCAG22/quickref/#status-messages); [Understanding 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)).

**Status message definition.** "Change in content that is not a change of context, and that provides information to the user on the success or results of an action, on the waiting state of an application, on the progress of a process, or on the existence of errors" ([WCAG 2.2 glossary](https://www.w3.org/TR/WCAG22/#dfn-status-message)).

**Applies directly** to "Creating your User..." and to a busy icon shown while the form stays on the same page. Understanding 4.1.3 examples include:

- "Searching...", "18 results returned", or "No results returned", if they do not take focus or cause a page refresh;
- "After a user activates a process, an icon symbolizing 'busy' appears on the screen. The screen reader announces 'application busy'";
- "After a user submits a form, text is added to the existing form which reads, 'Your form was successfully submitted.'"

**Does not require creating the message.** Understanding 4.1.3: "The purpose of this success criterion is not to force authors to generate new status messages. Its intent is to ensure that when status messages are displayed, they are programmatically identified."

**Removal of waiting text.** Understanding 4.1.3: if "busy" or "waiting" text disappears, sighted users take that as availability. Non-sighted users need equivalent information unless the end of waiting is a change of context. Where updating the visible message is not feasible, a non-visible status message can provide the equivalent ([Understanding 4.1.3, Removal of status text](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)).

**Sufficient techniques, not required markup.** For success, results, or application state: ARIA22 `role="status"`, in combination with a content technique such as G199 where that combination is listed ([ARIA22](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22); [Understanding 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)). For progress: ARIA23 `role="log"`, ARIA25 live region for a progress bar, ARIA27 `ariaNotify` ([ARIA23](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA23); [ARIA25](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA25)). Understanding 4.1.3 Situation C lists those progress techniques. How to Meet 4.1.3 Situation C lists ARIA23 and ARIA22 with G193; G193 is about a help avatar and is not a form-submit technique ([How to Meet 4.1.3](https://www.w3.org/WAI/WCAG22/quickref/#status-messages); [G193](https://www.w3.org/WAI/WCAG22/Techniques/general/G193)).

**Failure F103.** A status message fails 4.1.3 if it cannot be programmatically determined. F103 lists `role="status"`, `role="alert"`, `role="log"`, `aria-live="polite"` or `"assertive"`, and the HTML `output` element. It also says the role or property must be set before the dynamic content is added. The last step is whether assistive technology actually exposes the message ([F103](https://www.w3.org/WAI/WCAG22/Techniques/failures/F103)).

**ARIA22 advice, not a WCAG requirement.** `role="status"` has implicit `aria-live="polite"` and `aria-atomic="true"`. ARIA22 advises an explicit `aria-atomic="true"` because some environments do not treat `status` as atomic by default ([ARIA22](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22)). WAI-ARIA: authors SHOULD ensure an element with role `status` does not receive focus as a result of the status change ([WAI-ARIA 1.2, status role](https://www.w3.org/TR/wai-aria-1.2/#status)).

**`role="alert"`.** ARIA19 is a sufficient technique for error status messages that do not cause a change of context ([ARIA19](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19)). Understanding 4.1.3 lists as a future failure using `role="alert"` or `aria-live="assertive"` on content that is not important and time-sensitive. A waiting message is closer to the `status` examples than to an assertive alert. WCAG does not forbid `alert` for every waiting message; Understanding 4.1.3 advises against overusing assertive live regions.

**Focus.** 4.1.3 exists so status can be presented without receiving focus. Moving focus to the status is not required. Understanding 4.1.3 lists moving focus to new content with ARIA18 as advisory, and mainly for errors.

## Topic findings

### Status text versus spinner alone

WCAG does not say that status text is required, and does not say that a spinner alone is enough.

- If a spinner is shown and it conveys the waiting state, 1.1.1 requires a text alternative, and 4.1.3 requires that the status message be programmatically determinable. Understanding 4.1.3's busy-icon example expects a screen reader announcement such as "application busy."
- If visible status text conveys the waiting state, that text can be the information sighted users see. The same text still needs 4.1.3 programmatic identification if it is a status message that does not take focus. The spinner can then be decorative under 1.1.1 if it adds no information beyond the text.
- A spinner with no text alternative and no programmatic status fails the criteria that apply to non-text status content.
- Status text without a spinner can meet 1.1.1, 1.4.1, and 4.1.3 if the other applicable criteria are met. WCAG does not require a spinner.

### Disabled, `aria-disabled`, and `aria-busy`

WCAG does not require any of these three.

- HTML `disabled` is defined by HTML to stop user click activation and to remove the control from focusable areas. That is supporting behavior, not a WCAG mandate.
- `aria-disabled="true"` exposes a disabled state. WAI-ARIA says the element is perceivable but not operable, and that authors should change appearance. It does not, by itself, equal HTML `disabled`.
- `aria-busy="true"` tells assistive technologies that a region is being modified and that they MAY wait. It is not defined as disabling submit.
- 4.1.2 requires that the disabled or busy state, if that is the control's state, be programmatically determinable and that changes be notified.
- 1.4.3 and 1.4.11 exempt inactive controls from those contrast requirements. `aria-disabled` without making the control actually inoperable may not qualify as inactive. WCAG's inactive examples are disabled HTML controls.

### Live regions

4.1.3 requires programmatic determination, not a specific live-region attribute. ARIA22, `aria-live`, `role="status"`, `role="alert"`, `role="log"`, and HTML `output` are documented ways. F103 treats absence of those mechanisms as predicting failure, then confirms with assistive technology.

A live region should be present before the message is injected (F103; ARIA22 test procedure). Understanding 4.1.3 also warns that live regions can make an application too chatty.

### Timing: immediate versus delayed indicator

WCAG does not set a maximum delay before a loading indicator appears, and does not require the indicator to appear immediately.

Relevant constraints if a delay is used:

- 4.1.3 applies when the status message is displayed. A delay does not remove that duty after the message appears.
- 2.2.1 applies if the delay or the lifetime of a message is a content-set time limit on the user's ability to get information or complete a task.
- 2.2.2's five-second rule applies only to moving content that starts automatically and is in parallel with other content.

The product choice to show status immediately is compatible with WCAG and is not required by WCAG.

### Double-submit prevention

WCAG has no success criterion that says a form must reject a second submit.

Related requirements:

- If the button is disabled, 4.1.2 requires that disabled state to be programmatically determinable.
- HTML `disabled` prevents click activation of that control. That is HTML behavior, not a WCAG rule.
- 3.3.4 may require reverse, check, or confirm for high-consequence submissions. It does not require disabling the button.
- Allowing a second submit is not by itself a named WCAG failure. Duplicate registration is a product and data concern unless a WCAG criterion's conditions are met.

### Focus

WCAG does not require focus to move to the status, stay on the button, or stay on the field that had focus.

- 4.1.3 is written so status can be announced without moving focus. WAI-ARIA advises that `role="status"` not receive focus because of the status change.
- 2.4.3 requires a meaningful focus order if sequential navigation occurs. It does not name the loading-state focus target.
- 2.4.7 requires a visible focus indicator for the keyboard operable interface.
- HTML `disabled` makes the focused button non-focusable. Where focus goes next was not verified from the HTML text fetched for this research.
- 3.2.2 Understanding treats a button that becomes disabled when activated as changing its setting. A resulting focus change is a change of context. WCAG does not publish a submit-loading failure that settles this case.
- After failure, 3.3.1 requires the error in text. Understanding 3.3.1 notes that native HTML validation often moves focus to the first invalid field, and that this can meet 3.3.1. Moving focus to an error is one conforming pattern, not the only one. 3.3.1 itself does not mandate focus movement.

### Contrast and motion

- Status text: 1.4.3, 4.5:1 unless large text.
- Spinner graphic: 1.4.11 at 3:1 if the graphic is required to understand the waiting state.
- Disabled button and fields: inactive-component exception for 1.4.3 and 1.4.11. The exception is not a recommendation to use low contrast.
- Spinner motion: 2.2.2 likely out of scope when the user activated submit, with Note 4 as a further essential-animation note. 2.3.3 applies at AAA and can be met by honoring reduced motion, among other sufficient techniques. 2.3.1 applies only if the spinner flashes above threshold.

### Color-only indication

1.4.1 requires a visual cue other than color when color conveys the busy or disabled information. Text such as "Creating your User...", a spinner shape, or a change other than hue can supply that cue. Programmatic state under 4.1.2 does not satisfy 1.4.1 for sighted users who cannot distinguish the colors ([Understanding 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)).

## Mapping the chosen Register pattern

Chosen pattern: button stays visible, keeps "Register", and is disabled; spinner and status text appear below the button; fields are disabled; status appears immediately and stays until finish, failure, or navigation.

### What this pattern can satisfy

- **1.4.1**, if disabled styling, spinner, and status text give a visual cue besides color.
- **1.1.1 and 4.1.3**, if "Creating your User..." is visible and programmatically identified as a status message that does not take focus. The spinner can be ignored by assistive technology if the text is the equivalent information.
- **1.3.1**, if the status text is available as text and its relationship to the form is preserved in reading order.
- **1.4.3**, if the status text meets 4.5:1. The disabled button and fields can use the inactive exception.
- **1.4.11**, if the spinner meets 3:1 or is not required for understanding because the status text carries the waiting information.
- **2.5.3 and 2.4.6**, if the visible label remains "Register" and the accessible name still contains "Register" and still describes purpose.
- **4.1.2**, if HTML `disabled` is used according to specification, so disabled state and later enabled state are exposed.
- **3.2.2**, if submit does not cause an unannounced change of context beyond activating the submit control. Showing status without moving focus is a content change.
- **3.3.1**, only if a failed submit that is an input error is then described in text. The loading pattern itself does not satisfy 3.3.1.
- **2.2.2**, on the Understanding reading that a spinner started by activating Register did not start automatically.
- **2.3.3**, only at AAA, and only if spinner motion can be disabled or is essential. The chosen pattern as described does not mention reduced motion.

### What the pattern still needs, if it is implemented as described

These are conformance conditions, not extra product decisions:

- Programmatic status identification for the visible waiting text, and for the end of waiting if the text simply disappears and the page does not change context (4.1.3, F103, Understanding 4.1.3 on removal of status text).
- An accessible name that still contains the visible "Register" label (4.1.2, 2.5.3).
- Status text contrast of at least 4.5:1 (1.4.3).
- Spinner contrast of at least 3:1 if the spinner is required to understand the waiting state (1.4.11).
- A non-color visual cue for busy or disabled (1.4.1).
- Status text that remains available at 200% text size and at 320 CSS pixel reflow (1.4.4, 1.4.10).
- After failure, text identification of any automatically detected input error, and restoration of a usable form (3.3.1, 2.1.1).
- If Level AAA is a target: a way to disable spinner motion unless the motion is essential (2.3.3). C39 or SCR40 are sufficient techniques, not AA requirements.
- Focus visibility for whatever remains focused (2.4.7). The pattern description does not say where focus goes when the focused button is disabled.

### Alternatives that would also conform

WCAG does not rank these. Each can conform if the applicable success criteria are met:

- Visible status text with a programmatic status role, and no spinner.
- A spinner with a text alternative and a programmatic status, and no extra visible sentence, if 1.1.1 and 4.1.3 are met. Sighted users still need a visible indication that is not color alone if color is used to convey the state.
- Spinner and text inside the button, if the accessible name remains valid, 2.5.3 is met when visible text is present, and 4.1.3 still announces the waiting state without requiring focus on the status.
- Button label changed to a waiting label, if the new visible text is in the accessible name and the label still describes purpose.
- HTML `disabled` on the button, or another method that exposes disabled state under 4.1.2 and actually prevents a second activation. WCAG does not require disable in order to conform.
- `aria-disabled` with author-enforced inoperability and a visible disabled cue, if 4.1.2 and 1.4.1 are met. HTML `disabled` is not the only conforming method.
- Leaving focus where it is, moving focus, or letting the user agent move focus after disable, provided 2.4.3, 2.4.7, 3.2.1, and 3.2.2 remain satisfied.
- A native full-page submit that navigates away, where the waiting state is a change of context and 4.1.3 does not require an authored in-page status message.

## What WCAG does not decide

WCAG 2.2 does not decide:

- spinner inside the button versus below the button;
- whether the button label stays "Register" or changes while loading;
- whether fields are disabled, left editable, or made read-only;
- whether the second submit is blocked in the client, the server, or both;
- whether the indicator appears immediately or after a short delay;
- whether focus stays on the button, stays on the last field, or moves to the status;
- whether the waiting cue is a spinner, text, both, or another visible non-color cue;
- whether Kreacon uses one loading pattern on every form.

Those choices remain product decisions, constrained only by the success criteria that apply to the chosen presentation.

## Implications for this Register loading pattern

These implications follow from the sources above. They do not add product decisions the issue has not made.

- Issue 333 asks for an indication that work is happening, a disabled button and/or spinner, and no multiple submit. WCAG does not require those controls. If the page shows a waiting state without taking focus, WCAG 4.1.3 Level AA requires that the waiting message be programmatically determinable.
- The chosen visible pattern can conform at Level AA if the status text is identified as a status message, the text and any required spinner graphic meet contrast rules, the busy state is not conveyed by color alone, and the Register button keeps an accessible name that contains "Register".
- Disabling the button and fields with HTML `disabled` exposes disabled state and blocks click activation of those controls. WCAG does not require that mechanism. HTML `disabled` also makes those controls non-focusable.
- A spinner alone, with no text alternative and no programmatic status, would not meet 1.1.1 and 4.1.3 when the spinner is the waiting indication.
- Status text is not named by WCAG as mandatory. It is a direct way to satisfy the visible and textual side of the waiting indication. A spinner can still be used with that text.
- Immediate appearance is compatible with WCAG. WCAG does not set that timing.
- The same WCAG conditions apply to other same-page submits that show a waiting state. WCAG does not require every Kreacon form to use this Register pattern. 3.2.4 asks for consistent identification of components that have the same functionality.
- On failure, the busy state needs to end in a form the user can perceive and operate, and an automatically detected input error needs a text description under 3.3.1.
- Reduced-motion handling for the spinner is a Level AAA concern under 2.3.3, with C39 and SCR40 as sufficient techniques. It is not a Level AA requirement.
- `aria-busy` is defined as a modification hint to assistive technologies. It is not defined as disabling submit or as a substitute for a status message.

## Criteria checked and found not to be the loading requirement

| Criterion                         | Level | Finding                                                                                                                                                             |
| --------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.2.1 Timing Adjustable           | A     | Does not apply to ordinary request duration. Applies only if content sets a time limit, including a timeout that unlocks the form or removes needed information.    |
| 2.5.3 Label in Name               | A     | Does not apply as a special loading rule while the visible label stays "Register". Applies if the visible label changes.                                            |
| 3.2.1 On Focus                    | A     | Does not apply to submit or to post-submit disable.                                                                                                                 |
| 3.2.2 On Input                    | A     | Does not treat ordinary button activation as a setting change. Understanding text does treat a button that becomes disabled when activated as changing its setting. |
| 3.3.2 Labels or Instructions      | A     | Requires labels or instructions for input. Does not require a loading instruction.                                                                                  |
| 3.3.4 Error Prevention            | AA    | Does not automatically apply to Register. Understanding 3.3.4 excludes simple creation or editing from its confirmation intent.                                     |
| 2.3.3 Animation from Interactions | AAA   | Applies to a submit-triggered spinner if Level AAA is claimed. Not an AA requirement.                                                                               |
| 2.2.4 Interruptions               | AAA   | Not an AA requirement.                                                                                                                                              |
| 3.2.5 Change on Request           | AAA   | Not an AA requirement. User-activated submit is a user request.                                                                                                     |

## Items not verified from a primary source

- Where keyboard focus moves after the currently focused submit button is given HTML `disabled`. HTML defines the disabled control as not focusable. The HTML pages fetched here do not name the next focus destination.
- Whether a particular spinner animation is "essential" under 2.3.3. WCAG defines essential and does not classify loading spinners.
- Whether a particular spinner flashes under 2.3.1. That depends on the rendered animation.
- Whether Kreacon Register, login, vote, or admin save is a 3.3.4 legal commitment or a modification or deletion of user-controllable data. WCAG defines those categories; it does not classify these Kreacon actions.
- Browser and assistive-technology support for any specific live-region implementation. WCAG conformance depends on accessibility-supported techniques; this research did not test assistive technologies.
- WAI-ARIA Authoring Practices was not used as evidence. A fetch of the live-region practices URL returned 404, and no WCAG technique cited for this question required the APG as the definition of an attribute. WAI-ARIA 1.2 was used for `aria-busy`, `aria-disabled`, and `role="status"`.

## Sources

Normative:

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [WCAG 2.2 status message definition](https://www.w3.org/TR/WCAG22/#dfn-status-message)
- [WCAG 2.2 motion animation definition](https://www.w3.org/TR/WCAG22/#dfn-motion-animation)

Understanding WCAG 2.2:

- [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html)
- [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)
- [1.3.2 Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html)
- [1.3.3 Sensory Characteristics](https://www.w3.org/WAI/WCAG22/Understanding/sensory-characteristics.html)
- [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)
- [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)
- [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)
- [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- [2.2.4 Interruptions](https://www.w3.org/WAI/WCAG22/Understanding/interruptions.html)
- [2.3.1 Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)
- [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)
- [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html)
- [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
- [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
- [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)
- [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [3.2.1 On Focus](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html)
- [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html)
- [3.2.4 Consistent Identification](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html)
- [3.2.5 Change on Request](https://www.w3.org/WAI/WCAG22/Understanding/change-on-request.html)
- [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)
- [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html)
- [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)
- [3.3.4 Error Prevention (Legal, Financial, Data)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)
- [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)
- [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- [Understanding Techniques](https://www.w3.org/WAI/WCAG22/Understanding/understanding-techniques.html)
- [How to Meet 4.1.3](https://www.w3.org/WAI/WCAG22/quickref/#status-messages)

Techniques:

- [ARIA19](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19)
- [ARIA22](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22)
- [ARIA23](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA23)
- [ARIA25](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA25)
- [ARIA5](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA5)
- [C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39)
- [SCR40](https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40)
- [F103](https://www.w3.org/WAI/WCAG22/Techniques/failures/F103)
- [F20](https://www.w3.org/WAI/WCAG22/Techniques/failures/F20)
- [G14](https://www.w3.org/WAI/WCAG22/Techniques/general/G14)
- [G193](https://www.w3.org/WAI/WCAG22/Techniques/general/G193)
- [G199](https://www.w3.org/WAI/WCAG22/Techniques/general/G199)
- [H32](https://www.w3.org/WAI/WCAG22/Techniques/html/H32)
- [H91](https://www.w3.org/WAI/WCAG22/Techniques/html/H91)

Supporting, not WCAG success criteria:

- [WAI-ARIA 1.2, aria-busy](https://www.w3.org/TR/wai-aria-1.2/#aria-busy)
- [WAI-ARIA 1.2, aria-disabled](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled)
- [WAI-ARIA 1.2, status role](https://www.w3.org/TR/wai-aria-1.2/#status)
- [HTML Living Standard, disabled attribute](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#attr-fe-disabled)
- [HTML Living Standard, disabled elements](https://html.spec.whatwg.org/multipage/semantics-other.html#disabled-elements)
- [HTML Living Standard, focusable areas](https://html.spec.whatwg.org/multipage/interaction.html#focusable-areas)
- [HTML Living Standard, tabindex](https://html.spec.whatwg.org/multipage/interaction.html#the-tabindex-attribute)
