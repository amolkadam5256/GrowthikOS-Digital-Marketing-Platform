# 08. Automation आणि AI workflows

**थोडक्यात:** "Form भरला की WhatsApp पाठव, 1 दिवस थांब, उत्तर नाही तर call task बनव." Code शिवाय.

**Status:** New. **Rights:** `automation.read`, `automation.write` *(new)*.

## Screens

- `/tools/automation`: list, on or off, runs, errors.
- `/tools/automation/[id]`: canvas with steps, test with one contact.
- `/tools/automation/[id]/runs`: every run, every step, why it stopped.
- `/tools/automation/templates`: ready recipes.

## Building blocks

| Triggers | Conditions | Actions |
|-|-|-|
| New lead, form sent | Source, city, tag, score | Send WhatsApp or email |
| Message received, no reply | Time, working hours | Assign, change stage, add tag |
| Stage changed, deal won | Consent given | Make task, tell a person |
| Payment received or failed | Amount | Wait, split, webhook |
| Ad spend or cost per lead over a limit | Channel | Ask AI, ask for approval |
| New SEO problem, bad review | Severity | Make a report |

HighLevel publishes [its trigger list](https://help.gohighlevel.com/support/solutions/articles/155000002292-a-list-of-workflow-triggers), a good check for gaps.

## AI steps

Sort a message, read name and budget from text, write a reply, summarize a chat. Each AI step has a fixed output form, a credit limit and an "if unsure" path to a person. AI text to a customer waits for approval until the owner switches that off for that workflow.

## Logic

1. Changing a workflow makes a new version. Running contacts finish the old one.
2. One key per contact, workflow version and step: nothing runs twice.
3. Stops loops: a contact enters again only after a set time, and at most 50 steps.
4. Quiet hours 21:00 to 09:00 for marketing, by the contact's timezone.
5. Failed step: three tries, then the owner sees it with "Try again".
6. A "Stop everything" button.

## First recipes

Welcome a new lead, remind after no reply, bring back an old lead, ask for a review after a sale, payment reminder, birthday, cost per lead alert, weekly report.

## Data

`workflows`, `workflow_versions(definition json)`, `workflow_runs`, `workflow_run_steps`, `workflow_waits`.

## API

`GET|POST /automation/workflows`, `POST /{id}/publish|pause|test`, `GET /{id}/runs`, `POST /runs/{id}/retry`.

## Done when

- [ ] Restarting the server during a wait loses nothing.
- [ ] A workflow that triggers itself is stopped and reported.
- [ ] A webhook step cannot reach our own network.

## Tool details

From the saved tools: [05-social-growth](../tools/05-social-growth.md).

WhatsApp triggers, actions and recipes: [06-whatsapp](06-whatsapp.md).
