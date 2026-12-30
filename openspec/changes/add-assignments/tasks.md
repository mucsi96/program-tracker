# Tasks

Start only after `store-programs-in-program-tracker` is finished. Testing follows the `testing` skill. Tasks in `p07` and
`zx-spectrum` are ticked here in a pull request that links the one there.

## 1. Role and device route (p07 PR)

- [x] 1.1 In `p07`, add the role `manageAssignments` to `setup_program_tracker_api` and `GET /api/device/assignments` to `excluded_routes`; verify `terraform plan` shows only these, apply it after the owner approves, and verify that a new sign-in carries the role

## 2. Write assignments in the web app

- [x] 2.1 Add the `assignments` table, `GET` and `POST /api/assignments`, `GET /api/assignments/{id}`, and the pages for the list, a new assignment with preview, and reading one, with the navigation in the header; add the role to `test/mock-oidc.json` and the `auth` skill, and `createAssignment()` to `test/db.ts`; test-first with `ui` tests for "Send", "Preview", "Title or text is missing", "Newest first", "No assignments yet", "Unknown assignment" and "Picture address", and `api` tests for "Role is missing" and "Too long"
- [x] 2.2 Add `PUT` and `DELETE /api/assignments/{id}` with edit and delete in the web app; test-first with `ui` tests for "Correct a mistake" and "Delete" as seen in the web app

## 3. Read them on the Spectrum

- [x] 3.1 Add `GET /api/device/assignments` with its CSRF exemption; test-first with `api` tests for the order and texts, a missing token and the owner's access token
- [ ] 3.2 In `spectrum-launcher`, add the function that turns Markdown into styled lines; it is a complex utility: test it first with table-driven unit tests for every element of the worksheets, nested lists, tables, wrapping of long lines, spaces in code, HTML and pictures (ships with 3.3)
- [ ] 3.3 Add "Aufgaben" to the menu with list, text, scrolling and the messages for nothing to do and no connection; unit test scrolling to both ends; describe it in the README; install it on the Pi and verify "Read" and "Long assignment" on the screen with a worksheet from `spectrum-basic-challenges`

## 4. Print them

- [ ] 4.1 On the Pi, install `cups` and `weasyprint`, set up the Wi-Fi printer as default with `lpadmin -m everywhere`, and document it in the README without its real address; verify that a test page prints, and record in the pull request how long WeasyPrint takes for a worksheet and the boot time before and after
- [ ] 4.2 In `spectrum-launcher`, turn an assignment into the A4 page and print it with D as in design.md; test-first with unit tests for the HTML of a worksheet's elements, escaped HTML and left-out pictures, and with stand-ins for `weasyprint` and `lp` for "Pressed twice" and "No printer is set up"
- [ ] 4.3 Install it on the Pi and verify with a real worksheet "Print", "Printer is off" and "No printer is set up"; record the result in the pull request

## Workflow follow-up

- Archive the change after all groups are merged.
