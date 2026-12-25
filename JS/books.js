document.addEventListener("DOMContentLoaded", () => {
  const access = document.getElementById("booksAccess");
  const results = document.getElementById("bookResults");
  const list = document.getElementById("bookList");
  const search = document.getElementById("bookSearch");
  const empty = document.getElementById("bookEmpty");
  const reader = document.getElementById("readerPanel");
  const frame = document.getElementById("pdfFrame");
  const readerTitle = document.getElementById("readerTitle");
  const modal = document.getElementById("passcodeModal");
  const passcodeForm = document.getElementById("passcodeForm");
  const passcodeInput = document.getElementById("downloadPasscode");
  const passcodeError = document.getElementById("passcodeError");
  let books = [];
  let currentBook = null;

  function showAccess(title, message, actions = "") {
    access.innerHTML = `<div class="access-icon">▤</div><h2>${title}</h2><p>${message}</p>${actions ? `<div class="access-actions">${actions}</div>` : ""}`;
    access.hidden = false;
  }

  function safeBookId(book) {
    return encodeURIComponent(String(book.id || ""));
  }

  function openReader(book) {
    currentBook = book;
    readerTitle.textContent = book.title || "Reading book";
    // The server must authenticate this request and stream the PDF from private storage.
    // The toolbar is hidden where supported; browser rendering cannot be made impossible to save.
    frame.src = `/api/books/${safeBookId(book)}/view#toolbar=0&navpanes=0&scrollbar=1`;
    reader.hidden = false;
    reader.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderBooks() {
    const term = (search.value || "").trim().toLowerCase();
    const matches = books.filter(book =>
      [book.title, book.author, book.subject].some(value => String(value || "").toLowerCase().includes(term))
    );
    list.replaceChildren();
    matches.forEach(book => {
      const card = document.createElement("article");
      card.className = "book-card";
      const type = document.createElement("div");
      type.className = "book-type";
      type.textContent = book.subject || "BOOK";
      const title = document.createElement("h3");
      title.textContent = book.title || "Untitled book";
      const author = document.createElement("p");
      author.textContent = `Author: ${book.author || "Not specified"}`;
      const actions = document.createElement("div");
      actions.className = "book-card-actions";
      const read = document.createElement("button");
      read.type = "button";
      read.className = "reader-button";
      read.textContent = "Read online";
      read.addEventListener("click", () => openReader(book));
      const download = document.createElement("button");
      download.type = "button";
      download.className = "reader-button secondary";
      download.textContent = "Download (passcode)";
      download.addEventListener("click", () => {
        currentBook = book;
        passcodeError.hidden = true;
        passcodeInput.value = "";
        modal.hidden = false;
        passcodeInput.focus();
      });
      actions.append(read, download);
      card.append(type, title, author, actions);
      list.appendChild(card);
    });
    empty.hidden = matches.length !== 0;
  }

  async function initialize() {
    try {
      // Signed-in account is required to read online. Payment is checked separately for downloads.
      const statusResponse = await fetch("/api/membership/status", { credentials: "include" });
      if (statusResponse.status === 401) {
        showAccess("Sign in to read books", "Create a DATCH WEB account or sign in to use the online book reader.",
          '<a class="primary-btn" href="auth.html">Sign in / Register</a>');
        return;
      }
      if (!statusResponse.ok) throw new Error("Account service unavailable");

      const booksResponse = await fetch("/api/books", { credentials: "include" });
      if (!booksResponse.ok) throw new Error("Book library unavailable");
      const payload = await booksResponse.json();
      books = Array.isArray(payload.books) ? payload.books : [];
      access.hidden = true;
      results.hidden = false;
      renderBooks();
      search.addEventListener("input", renderBooks);
    } catch (error) {
      showAccess("Book library setup required",
        "The online reader is ready in this project, but the secure backend is not connected. The server must authenticate members and provide the protected PDF viewing and download endpoints.");
    }
  }

  document.getElementById("closeReader").addEventListener("click", () => {
    frame.src = "about:blank";
    reader.hidden = true;
    currentBook = null;
  });

  document.getElementById("requestDownload").addEventListener("click", () => {
    if (!currentBook) return;
    passcodeError.hidden = true;
    passcodeInput.value = "";
    modal.hidden = false;
    passcodeInput.focus();
  });

  function closeModal() {
    modal.hidden = true;
    passcodeForm.reset();
    passcodeError.hidden = true;
  }
  document.getElementById("closePasscode").addEventListener("click", closeModal);
  document.getElementById("cancelPasscode").addEventListener("click", closeModal);
  modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });

  passcodeForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!currentBook) return;
    const button = document.getElementById("confirmDownload");
    button.disabled = true;
    button.textContent = "Verifying…";
    passcodeError.hidden = true;
    try {
      // The server validates the passcode, payment record, expiry and book permission.
      const response = await fetch(`/api/books/${safeBookId(currentBook)}/download`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcodeInput.value })
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Passcode could not be verified. Contact the administrator if you have already paid.");
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `${(currentBook.title || "DATCH-WEB-book").replace(/[^a-z0-9-_ ]/gi, "").trim() || "DATCH-WEB-book"}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
      closeModal();
    } catch (error) {
      passcodeError.textContent = error.message;
      passcodeError.hidden = false;
    } finally {
      button.disabled = false;
      button.textContent = "Verify and download";
    }
  });

  initialize();
});
