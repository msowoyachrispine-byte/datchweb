DATCH WEB — MEMBERSHIP PLATFORM FRONTEND
========================================
BOOKS LIBRARY
-------------
- Signed-in users can open PDF books in the website's online reader.
- Downloading is a separate paid service.
- After payment is verified, the administrator issues a download passcode.
- The user enters that passcode on the book page to request a download.

PROJECT CONTENTS
----------------
- HTML/index.html — homepage
- HTML/books.html — online PDF reader and passcode download interface
- HTML/about.html — About DATCH WEB
- HTML/contact.html — Contact page
- HTML/auth.html — sign-in and registration UI preview
- HTML/admin.html — administrator dashboard preview
- BOOKS/ — place PDF files here during development
- BOOKS/catalog.json — sample catalogue structure
- CSS/ — website styles
- JS/ — frontend scripts
- IMAGES/logo.jpg — logo asset

REQUIRED BACKEND ENDPOINTS
--------------------------
1. GET /api/membership/status
   Requires a signed-in session. Returns account status. This is used to confirm
   the user is signed in for reading. Do not trust client-side status flags.

2. GET /api/books
   Requires a signed-in session. Returns book metadata only, e.g.
   { "books": [{ "id": "math-01", "title": "Mathematics", "author": "...",
   "subject": "Mathematics" }] }. Do not return public file paths.

3. GET /api/books/:id/view
   Requires a signed-in session. Streams the PDF inline from PRIVATE storage.
   Set Content-Type: application/pdf and Content-Disposition: inline.
   Verify the book ID against the database. Never expose the BOOKS folder as a
   public static directory for member-only content.

4. POST /api/books/:id/download
   Requires a signed-in session. Accepts JSON { "passcode": "..." }.
   On the server, verify that the passcode is valid, issued by an administrator,
   linked to a verified payment, not expired/revoked, and permitted for this user
   and book (according to your policy). Rate-limit attempts and log successful
   downloads. Only then stream the PDF as an attachment using
   Content-Disposition: attachment. Never validate passcodes in JavaScript.

ADMIN PASSCODE PROCESS
----------------------
- Admin confirms the user's payment.
- Admin issues a unique, hard-to-guess passcode through the protected admin area.
- Store only a secure hash of the passcode in the database, not plain text.
- Set expiry, allowed user/account, and usage limit (prefer one-time use).
- Revoke or expire passcodes when appropriate.
- Never put admin passcodes in catalog.json or public frontend files.

IMPORTANT PDF PROTECTION LIMIT
------------------------------
The online reader can hide the normal PDF toolbar in browsers that support the
toolbar fragment, and the website does not show a direct public file link.
However, a browser must receive the PDF pages to display them. No ordinary web
page can guarantee that a determined user cannot save, screenshot, photograph,
or otherwise copy displayed content. For stronger deterrence, use per-user
watermarks and private server-side streaming. Do not promise absolute
copy/download prevention.

BOOK STORAGE
------------
For local development, place authorized PDF files in BOOKS/. For production,
move them to private server storage outside the public web root. The backend
should stream files only after checking authentication and access rules.

Only upload books you own or are permitted to distribute.
