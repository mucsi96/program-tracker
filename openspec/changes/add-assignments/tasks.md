# Tasks

Start only after `store-programs-in-program-tracker` is finished. Testing follows the `testing` skill. Tasks in `p07` and
`zx-spectrum` are ticked here in a pull request that links the one there. Groups 1 to 3 were built before assignments became
messages and keep the old names.

## 1. Role and device route (p07 PR)

- [x] 1.1 In `p07`, add the role `manageAssignments` to `setup_program_tracker_api` and `GET /api/device/assignments` to `excluded_routes`; verify `terraform plan` shows only these, apply it after the owner approves, and verify that a new sign-in carries the role

## 2. Write assignments in the web app

- [x] 2.1 Add the `assignments` table, `GET` and `POST /api/assignments`, `GET /api/assignments/{id}`, and the pages for the list, a new assignment with preview, and reading one, with the navigation in the header; add the role to `test/mock-oidc.json` and the `auth` skill, and `createAssignment()` to `test/db.ts`; test-first with `ui` tests for "Send", "Preview", "Title or text is missing", "Newest first", "No assignments yet", "Unknown assignment" and "Picture address", and `api` tests for "Role is missing" and "Too long"
- [x] 2.2 Add `PUT` and `DELETE /api/assignments/{id}` with edit and delete in the web app; test-first with `ui` tests for "Correct a mistake" and "Delete" as seen in the web app

## 3. Read them on the Spectrum

- [x] 3.1 Add `GET /api/device/assignments` with its CSRF exemption; test-first with `api` tests for the order and texts, a missing token and the owner's access token
- [x] 3.2 In `spectrum-launcher`, add the function that turns Markdown into styled lines; it is a complex utility: test it first with table-driven unit tests for every element of the worksheets, nested lists, tables, wrapping of long lines, spaces in code, HTML and pictures (ships with 3.3)
- [x] 3.3 Add "Aufgaben" to the menu with list, text, scrolling and the messages for nothing to do and no connection; unit test scrolling to both ends; describe it in the README; install it on the Pi and verify "Read" and "Long assignment" on the screen with a worksheet from `spectrum-basic-challenges`

## 4. Use only the arrow keys

- [x] 4.1 In `spectrum-launcher`, switch between list and text with Left and Right, and select or scroll with Up and Down as in design.md, with a highlighted border and matching key help; remove Page Up and Page Down; test-first with unit tests for "Switch between list and text", "Long message" (to both ends) and the key help; update the README; install it on the Pi and verify both scenarios with its keyboard

## 5. From assignments to messages

- [x] 5.1 In `p07`, add the role `manageMessages`, and `GET /api/device/messages` and `PUT /api/device/messages/read` to `excluded_routes`, next to the old ones; verify `terraform plan` shows only these, apply it after the owner approves, and verify that a new sign-in carries the role
- [x] 5.2 Rename assignments to messages in the server, the web app and the tests as in design.md, with a migration that keeps what was sent; change the role in `test/mock-oidc.json` and the `auth` skill; test-first by changing the existing `ui` and `api` tests to the new names, addresses and routes; verify in production that messages sent earlier are listed
- [x] 5.3 In `spectrum-launcher`, read `/api/device/messages` and rename "Aufgaben" to "Nachrichten" in the menu, the code and the README; change the unit tests first; install it on the Pi soon after 5.2 is deployed and verify "Read"
- [ ] 5.4 In `p07`, remove the role `manageAssignments` and the route `/api/device/assignments`; verify `terraform plan` shows only these, apply it after the owner approves, and verify that the messages still work in the web app and on the Spectrum

## 6. Notice unread messages

- [ ] 6.1 Add `read` to the `messages` table and to `GET /api/device/messages`, and add `PUT /api/device/messages/read` with its CSRF exemption; add the route to the `auth` skill; test-first with `api` tests for a new message, marking one of two, "Correct a message he has read", an unknown ID, a missing token and the owner's access token
- [ ] 6.2 In `spectrum-launcher`, load the messages in the background and show the count and the color in the menu and in the list; mark a message as read when he switches to its text; test-first with unit tests for "Something is unread", "Read one", "Everything is read", "Only passed in the list", "Arrives while the menu is open" and "Read without a connection"; describe it in the README; install it on the Pi and verify "Arrives while the menu is open", "Read one" and that it is still read after a restart

## 7. Print them

- [ ] 7.1 On the Pi, install `cups` and `weasyprint`, set up the Wi-Fi printer as default with `lpadmin -m everywhere`, and document it in the README without its real address; verify that a test page prints, and record in the pull request how long WeasyPrint takes for a worksheet and the boot time before and after
- [ ] 7.2 In `spectrum-launcher`, turn a message into the A4 page and print it with D as in design.md; test-first with unit tests for the HTML of a worksheet's elements, escaped HTML and left-out pictures, and with stand-ins for `weasyprint` and `lp` for "Pressed twice" and "No printer is set up"
- [ ] 7.3 Install it on the Pi and verify with a real worksheet "Print", "Printer is off" and "No printer is set up"; record the result in the pull request

## Workflow follow-up

- Archive the change after all groups are merged.
