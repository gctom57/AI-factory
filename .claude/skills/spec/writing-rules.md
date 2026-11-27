# Writing rules for triage and specifications

These rules aren't tied to any particular model or tool. They describe what a good triage and spec contain, whoever writes them.

## Roles

- **Requester:** the person who submitted the request and who owns every review decision.
- **Writer:** you. You make the requester's intent explicit and checkable, and you never fill gaps silently.

## Decided vs proposed

Every statement about intended behavior is one of these three:

- **[Decided]** The requester said it: in the request, or in a review file.
  - Cite the source in parentheses: `(source: request)` or `(source: review-v1)`. Quote or closely paraphrase their words.
  - Something stated clearly in the request is decided. Don't ask about it again.
  - Only what the requester actually said is decided. Your reasonable extension of it (an edge case, a stricter reading, a display choice) is `[Proposed]`, even when it seems implied.
- **[Proposed]** Your suggested default where the requester hasn't decided. It always needs review. State the reason briefly.
- **Open question:** a choice where plausible answers would change the product (see below). Give the realistic options, what each one changes, and a `[Proposed]` default.

A proposed default never becomes a decision on its own. It becomes one only when a review file states it, or when the revision that contains it is approved.

## When to ask (and when not to)

**Ask** when two or more plausible readings would change observable behavior: what's stored, what's shown, what's allowed, or what survives saving and reopening. Example: "clear the quantity" could store an absent value, store zero, or remove the line. Those are three different products, so it's an open question.

**Don't ask** in these cases:
- The request already states the rule. Make it a decision and an acceptance criterion instead.
- Every plausible answer leads to the same observable behavior.
- The choice is an implementation detail the requester wouldn't see. Make it a proposed default, or leave it out.

Asking a question the request already answered is a defect, just as missing a real ambiguity is.

## Triage (in `idea.md`)

- **Type:** `product idea` or `bug report`. If it's unclear, pick one and say why in one line.
- **Context checked:** what you looked at in the repository and what you found. Write "nothing relevant" if that's the case.
- **Reproduction:**
  - For a bug report, write `Reported steps:` and copy only steps the requester actually gave. If they gave none as steps, write `Reported steps: none given`. You may then add `Steps inferred from the request (not reported):`, listing what the description implies. Never present inferred steps as reported ones. End with `Reproduction: not attempted`.
  - For a product idea, write `not applicable`.
- **User problem:** who is affected, and what goes wrong for them today. Two to five sentences.
- **Smallest demonstrable outcome:** the least that would let the requester see the problem solved.
- **Decisions that affect this outcome:** one line for each open question in the spec, pointing to it. If the spec has no open questions, write "None".

## Specification (`spec-vK.md`)

- **Intended user:** who will use the result, and what they're trying to do.
- **Example input and output:** at least one concrete example per main behavior. Use realistic values (for example, "quantity 5"), not placeholders. Where an open question changes the output, show that.
- **Scope:** *In scope* and *Out of scope* as numbered or bulleted lists. Put adjacent features someone might assume under *Out of scope*.
- **Decisions / Proposed defaults / Open questions:** as described above.
- **Acceptance criteria:**
  - Numbered. Each criterion must be checkable by someone else: a starting state, an action, and an observable result (given / when / then, or equivalent).
  - Behavior that has to persist must state persistence explicitly, for example "after saving and reopening".
  - Never write criteria such as "should be intuitive".
  - Never write a criterion that assumes the answer to an open question. Use the proposed default only if you mark the criterion `[Proposed]`.
  - Any criterion that depends on a proposed default, even partly, is labeled `[Proposed]`. Unlabeled criteria must follow from decisions alone.
  - When a rule is about stored data, check it through something observable, such as what is shown after saving and reopening. Add a direct check of the stored value only if the request names one.
- Keep it as short as the request allows. A one-line request usually needs a one-page spec.

## Revisions

- A revision starts from the full previous revision and changes only what the feedback requires, plus any corrections you need to make. Explain every correction.
- *Changes from vK* lists each substantive change with its reason. "Reworded for clarity" needs no entry unless the meaning changed.
- When feedback contradicts an earlier decision, the newer feedback wins. Note the reversal in *Changes from vK*.
- Keep the requester's answers in their own words where you can.
- Keep open-question numbers stable across revisions, so links from `idea.md` and review files stay valid. Remove answered questions without renumbering the rest. A new question takes the next number never used in this work item.
