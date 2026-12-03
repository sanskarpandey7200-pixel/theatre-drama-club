document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     FEATURE 1: Light / Dark Theme Toggle (All Pages)
     ========================================================= */
  const themeToggle = document.getElementById("themeToggle");
  if (localStorage.getItem("theatreTheme") === "light") {
    document.body.classList.add("light-mode");
    if (themeToggle) themeToggle.textContent = "🌙 Dark Mode";
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("light-mode");
      const isLight = document.body.classList.contains("light-mode");
      localStorage.setItem("theatreTheme", isLight ? "light" : "dark");
      themeToggle.textContent = isLight ? "🌙 Dark Mode" : "☀ Light Mode";
    });
  }

  /* =========================================================
     FEATURE 2: Show Genre Filter & Live Search (shows.html)
     ========================================================= */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const showSearch = document.getElementById("showSearch");
  const showCards = document.querySelectorAll(".show-card");
  const showCount = document.getElementById("showCount");
  let activeGenre = "all";

  function filterShows() {
    if (!showCards.length) return;
    const query = showSearch ? showSearch.value.trim().toLowerCase() : "";
    let visible = 0;

    showCards.forEach((card) => {
      const genre = card.dataset.genre;
      const title = card.dataset.title.toLowerCase();
      const matchesGenre = activeGenre === "all" || genre === activeGenre;
      const matchesSearch = title.includes(query);

      if (matchesGenre && matchesSearch) {
        card.style.display = "block";
        visible++;
      } else {
        card.style.display = "none";
      }
    });

    if (showCount) {
      showCount.textContent = `Showing ${visible} upcoming show${visible === 1 ? "" : "s"}`;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeGenre = btn.dataset.genre;
      filterShows();
    });
  });

  if (showSearch) {
    showSearch.addEventListener("input", filterShows);
  }

  /* =========================================================
     FEATURE 3: Dynamic Ticket Cost Calculator (shows.html)
     ========================================================= */
  const calcShow = document.getElementById("calcShow");
  const calcTier = document.getElementById("calcTier");
  const calcQty = document.getElementById("calcQty");
  const totalPrice = document.getElementById("totalPrice");
  const reserveBtn = document.getElementById("reserveBtn");
  const reserveMsg = document.getElementById("reserveMsg");

  function updateTicketTotal() {
    if (!calcShow || !calcTier || !calcQty || !totalPrice) return;
    const base = parseFloat(calcShow.value);
    const multiplier = parseFloat(calcTier.value);
    const qty = Math.max(1, Math.min(10, parseInt(calcQty.value, 10) || 1));
    const total = Math.round(base * multiplier * qty);
    totalPrice.textContent = `₹${total}`;
  }

  if (calcShow && calcTier && calcQty) {
    [calcShow, calcTier, calcQty].forEach((el) =>
      el.addEventListener("input", updateTicketTotal)
    );
    updateTicketTotal();
  }

  if (reserveBtn && reserveMsg) {
    reserveBtn.addEventListener("click", () => {
      const showName = calcShow.options[calcShow.selectedIndex].text.split(" (")[0];
      const tierName = calcTier.options[calcTier.selectedIndex].text.split(" (")[0];
      const qty = calcQty.value;
      reserveMsg.classList.remove("hidden");
      reserveMsg.innerHTML = `<strong>Reservation Confirmed:</strong> ${qty} × ${tierName} seat(s) for <em>${showName}</em>. Total payable at counter: <strong>${totalPrice.textContent}</strong>.`;
    });
  }

  /* =========================================================
     FEATURE 4: XML Archive Loader & DOM Parser (shows.html)
     ========================================================= */
  const loadXmlBtn = document.getElementById("loadXmlBtn");
  const xmlContainer = document.getElementById("xmlContainer");

  const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>
<theatreArchive club="Curtain Call">
  <production id="P101">
    <title>Shadows of Elsinore</title>
    <director>Aarav Sharma</director>
    <genre>Tragedy</genre>
    <year>2025</year>
    <venue>Main Auditorium</venue>
    <audienceCount>420</audienceCount>
  </production>
  <production id="P102">
    <title>Exam Night Blues</title>
    <director>Sneha Nair</director>
    <genre>Comedy</genre>
    <year>2025</year>
    <venue>Open Air Stage</venue>
    <audienceCount>510</audienceCount>
  </production>
  <production id="P103">
    <title>Khamoshi Ke Paar</title>
    <director>Meera Verma</director>
    <genre>Nukkad Natak</genre>
    <year>2026</year>
    <venue>Central Lawn</venue>
    <audienceCount>600</audienceCount>
  </production>
</theatreArchive>`;

  function renderXmlTable(xmlString) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, "application/xml");
    const productions = xmlDoc.getElementsByTagName("production");

    let html = `<table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Production Title</th>
          <th>Director</th>
          <th>Genre</th>
          <th>Year</th>
          <th>Venue</th>
          <th>Audience</th>
        </tr>
      </thead>
      <tbody>`;

    for (let i = 0; i < productions.length; i++) {
      const p = productions[i];
      html += `<tr>
        <td>${p.getAttribute("id")}</td>
        <td>${p.getElementsByTagName("title")[0].textContent}</td>
        <td>${p.getElementsByTagName("director")[0].textContent}</td>
        <td>${p.getElementsByTagName("genre")[0].textContent}</td>
        <td>${p.getElementsByTagName("year")[0].textContent}</td>
        <td>${p.getElementsByTagName("venue")[0].textContent}</td>
        <td>${p.getElementsByTagName("audienceCount")[0].textContent}</td>
      </tr>`;
    }
    html += `</tbody></table>`;
    xmlContainer.innerHTML = html;
  }

  if (loadXmlBtn && xmlContainer) {
    loadXmlBtn.addEventListener("click", () => {
      fetch("productions.xml")
        .then((res) => {
          if (!res.ok) throw new Error("Fetch blocked or missing");
          return res.text();
        })
        .then((data) => renderXmlTable(data))
        .catch(() => renderXmlTable(fallbackXml));
    });
  }

  /* =========================================================
     FEATURE 5: Audition & Contact Form Validation + FAQ Accordion
     ========================================================= */
  const auditionForm = document.getElementById("auditionForm");
  if (auditionForm) {
    auditionForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;

      const name = document.getElementById("fullName").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const dept = document.getElementById("department").value;
      const bio = document.getElementById("bio").value.trim();

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneRegex = /^\d{10}$/;

      document.getElementById("nameError").textContent =
        name.length < 3 ? "Enter at least 3 characters." : "";
      if (name.length < 3) isValid = false;

      document.getElementById("emailError").textContent =
        !emailRegex.test(email) ? "Enter a valid email address." : "";
      if (!emailRegex.test(email)) isValid = false;

      document.getElementById("phoneError").textContent =
        !phoneRegex.test(phone) ? "Enter a valid 10-digit phone number." : "";
      if (!phoneRegex.test(phone)) isValid = false;

      document.getElementById("deptError").textContent =
        !dept ? "Please select a preferred wing." : "";
      if (!dept) isValid = false;

      document.getElementById("bioError").textContent =
        bio.length < 15 ? "Please write at least 15 characters." : "";
      if (bio.length < 15) isValid = false;

      const resultBox = document.getElementById("auditionResult");
      if (isValid) {
        resultBox.classList.remove("hidden");
        resultBox.innerHTML = `<strong>Registration Successful!</strong> Thank you, <strong>${name}</strong>. Your audition slot for <em>${dept}</em> has been sent to <strong>${email}</strong>.`;
        auditionForm.reset();
      } else {
        resultBox.classList.add("hidden");
      }
    });
  }

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;

      const cName = document.getElementById("cName").value.trim();
      const cEmail = document.getElementById("cEmail").value.trim();
      const cMessage = document.getElementById("cMessage").value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      document.getElementById("cNameError").textContent =
        cName.length < 2 ? "Name is required." : "";
      if (cName.length < 2) isValid = false;

      document.getElementById("cEmailError").textContent =
        !emailRegex.test(cEmail) ? "Valid email is required." : "";
      if (!emailRegex.test(cEmail)) isValid = false;

      document.getElementById("cMsgError").textContent =
        cMessage.length < 10 ? "Message must be at least 10 characters." : "";
      if (cMessage.length < 10) isValid = false;

      const resultBox = document.getElementById("contactResult");
      if (isValid) {
        resultBox.classList.remove("hidden");
        resultBox.innerHTML = `<strong>Message Sent!</strong> We will respond to <strong>${cEmail}</strong> shortly.`;
        contactForm.reset();
      } else {
        resultBox.classList.add("hidden");
      }
    });
  }

  // FAQ Accordion DOM manipulation (contact.html)
  const faqQuestions = document.querySelectorAll(".faq-question");
  faqQuestions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const isOpen = item.classList.toggle("open");
      btn.querySelector("span").textContent = isOpen ? "−" : "+";
    });
  });
});