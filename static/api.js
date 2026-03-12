// API CONFIG
const API_BASE = "http://127.0.0.1:8000";

// Map dish names from UI to backend enum
const dishMap = {
  "Atlantic Salmon": "card_1",
  "Black Truffle Tagliatelle": "card_2",
  "Heritage Lamb Rack": "card_3",
  "Valrhona Dark Tart": "card_4"
};

document.addEventListener("DOMContentLoaded", () => {

  /* =========================
        ORDER SYSTEM API
  ========================= */

  const orderButtons = document.querySelectorAll(".btn-order-trigger");

  orderButtons.forEach(button => {

    button.addEventListener("click", (e) => {

      const card = e.currentTarget.closest(".card");
      const footer = card.querySelector(".order-management");

      footer.innerHTML = `
        <div class="table-prompt">
          <label style="font-size:0.7rem;color:#aaa">TABLE #</label>
          <input type="number" class="table-input" min="1" max="99" placeholder="--">
          <button class="btn-confirm">OK</button>
        </div>
      `;

      const input = footer.querySelector(".table-input");
      const confirm = footer.querySelector(".btn-confirm");

      input.focus();

      confirm.addEventListener("click", async () => {

        const table = input.value.trim();

        if (!table) {
          input.style.borderColor = "red";
          return;
        }

        const dishName = card.querySelector("h4").innerText;

        const orderPayload = {
          Order: dishMap[dishName],
          table_number: parseInt(table)
        };

        try {

          const res = await fetch(`${API_BASE}/order`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(orderPayload)
          });

          const data = await res.json();

          footer.innerHTML = `
            <div class="order-success">
              ${data.status === "accepted"
                ? `Order sent ✓ (Table ${data.table})`
                : "Order already processing"}
            </div>
          `;

        } catch (err) {

          footer.innerHTML = `
            <div class="order-success" style="color:red">
              Server Error
            </div>
          `;

          console.error(err);
        }

      });

      input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") confirm.click();
      });

    });

  });


  /* =========================
        REVIEW SYSTEM API
  ========================= */

  const form = document.getElementById("contactForm");

  if (form) {

    form.addEventListener("submit", async (e) => {

      e.preventDefault();

      const name = document.getElementById("name").value;
      const email = document.getElementById("email").value;
      const message = document.getElementById("message").value;

      const payload = {
        client_name: name,
        client_email: email,
        client_message: message
      };

      const btn = form.querySelector("button");

      try {

        const res = await fetch(`${API_BASE}/reviews`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        const data = await res.json();

        btn.textContent = "Message Sent ✓";
        btn.style.background = "#28a745";

        form.reset();

      } catch (err) {

        btn.textContent = "Error Sending";

        console.error(err);

      }

      setTimeout(() => {
        btn.textContent = "Send Message";
        btn.style = "";
      }, 3000);

    });

  }

});