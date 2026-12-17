(function () {
  var SHEET_URL = "https://script.google.com/macros/s/AKfycbyQTZZsmZw1JvP4s2-4nGKn6zENirLFZlKTyGSzxh5P1-_jr5JTW6mSaCTUo2WA3zzP/exec";

  function patchCheckout() {
    var cf = document.getElementById("cf");
    var cl = document.getElementById("cl");
    if (!cf || !cl || !document.getElementById("cn") || document.getElementById("ce")) return;

    var ar = document.documentElement.lang === "ar";
    var em = document.createElement("input");
    em.id = "ce";
    em.type = "email";
    em.placeholder = "name@example.com";

    var city = document.createElement("input");
    city.id = "cc";
    city.type = "text";
    city.placeholder = ar ? "القاهرة / الجيزة" : "Cairo / Giza";

    var zip = document.createElement("input");
    zip.id = "cz";
    zip.type = "text";
    zip.placeholder = "11511";

    var phoneInput = document.getElementById("cp");
    var phoneLabel = phoneInput.previousElementSibling;
    var emLabel = document.createElement("label");
    emLabel.textContent = ar ? "البريد الإلكتروني" : "Email";
    cf.insertBefore(emLabel, phoneLabel);
    cf.insertBefore(em, phoneLabel);

    var msgEl = cf.querySelector(".msg");
    var cityLabel = document.createElement("label");
    cityLabel.textContent = ar ? "المدينة / المحافظة" : "City";
    var zipLabel = document.createElement("label");
    zipLabel.textContent = ar ? "الرمز البريدي" : "Postal code";
    cf.insertBefore(cityLabel, msgEl);
    cf.insertBefore(city, msgEl);
    cf.insertBefore(zipLabel, msgEl);
    cf.insertBefore(zip, msgEl);

        var VISA_LINK = "";
        var INSTAPAY_INFO = "01152884469 — (@mezo yehya)";
    var payLabel = document.createElement("label");
    payLabel.textContent = ar ? "طريقة الدفع" : "Payment method";
    var paySelect = document.createElement("select");
    paySelect.id = "pm";
    [
      ["cod", ar ? "الدفع عند الاستلام (Cash on Delivery)" : "Cash on Delivery"],
      ["visa", ar ? "بطاقة بنكية (Visa / Mastercard)" : "Visa / Mastercard"],
      ["instapay", ar ? "إنستاباي / محفظة إلكترونية" : "InstaPay / Mobile Wallet"]
    ].forEach(function (opt) {
      var o = document.createElement("option");
      o.value = opt[0];
      o.textContent = opt[1];
      paySelect.appendChild(o);
    });
    cf.insertBefore(payLabel, msgEl);
    cf.insertBefore(paySelect, msgEl);
    var payHint = document.createElement("p");
    payHint.id = "payHint";
    payHint.style.cssText = "display:none;margin:.5rem 0;padding:.6rem .75rem;background:#f4f8ff;border:1px solid #cfe0ff;font-size:.88rem;color:#081a3d";
    cf.insertBefore(payHint, msgEl);

    function updatePayHint() {
      if (paySelect.value === "instapay") {
        payHint.style.display = "block";
        payHint.textContent = (ar ? "InstaPay / المحفظة: " : "InstaPay / Wallet: ") + INSTAPAY_INFO;
      } else {
        payHint.style.display = "none";
      }
    }
    paySelect.addEventListener("change", updatePayHint);
    updatePayHint();

    var oldBtn = cf.querySelector("button.btn.solid");
    var newBtn = oldBtn.cloneNode(true);
    newBtn.textContent = ar ? "تأكيد الطلب" : "Complete order";
    oldBtn.parentNode.replaceChild(newBtn, oldBtn);

    newBtn.onclick = function () {
      var nameVal = document.getElementById("cn").value.trim();
      var emailVal = em.value.trim();
      var phoneVal = phoneInput.value.trim();
      var addrVal = document.getElementById("ca").value.trim();
      var cityVal = city.value.trim();
      var zipVal = zip.value.trim();

      if (!nameVal || !emailVal || !phoneVal || !addrVal || !cityVal || !zipVal) {
        msgEl.className = "msg";
        msgEl.textContent = ar ? "من فضلك املى كل بيانات الشحن." : "Please fill in all shipping fields.";
        return;
      }

      var savedCart = [];
      var savedItems = [];
      try { savedCart = JSON.parse(localStorage.getItem("tn2_cart") || "[]"); } catch (e) {}
      try { savedItems = JSON.parse(localStorage.getItem("tn2_items") || "[]"); } catch (e) {}

      var total = 0;
      var lines = savedCart.map(function (c) {
        var found = savedItems.filter(function (x) { return x.id === c.id; })[0];
        if (!found) return "";
        total += (found.p || 0) * c.q;
        var title = typeof found.n === "string" ? found.n : (found.n[document.documentElement.lang] || found.n.en || "");
        return title + " (" + c.s + ") x" + c.q;
      }).filter(Boolean);

      var orderNo = "TN-" + Date.now().toString().slice(-6);
            var payText = paySelect.options[paySelect.selectedIndex].text;
      var details = orderNo + " | Payment: " + payText + " | Email: " + emailVal + " | Address: " + addrVal + ", " + cityVal + " | Postal: " + zipVal;
        var oldBox = document.getElementById("orderReviewBox");
      if (oldBox) oldBox.remove();

      var review = document.createElement("div");
      review.id = "orderReviewBox";
      review.style.cssText = "margin-top:.8rem;padding:.9rem;background:#f4f8ff;border:1px solid #1b4fd8;color:#081a3d;font-size:.88rem;line-height:1.6";

      var titleEl = document.createElement("b");
      titleEl.textContent = ar ? "مراجعة وتأكيد الطلب (" + orderNo + ")" : "Review & Confirm Order (" + orderNo + ")";
      review.appendChild(titleEl);

      var infoEl = document.createElement("p");
      infoEl.style.margin = ".5rem 0 .8rem";
      infoEl.style.whiteSpace = "pre-line";
      infoEl.textContent =
        (ar ? "المنتجات: " : "Product: ") + lines.join(", ") + "\n" +
        (ar ? "الإجمالي: " : "Total: ") + total + " EGP\n" +
        (ar ? "الاسم: " : "Name: ") + nameVal + "\n" +
        (ar ? "الهاتف: " : "Phone: ") + phoneVal + "\n" +
        (ar ? "البريد: " : "Email: ") + emailVal + "\n" +
        (ar ? "العنوان: " : "Address: ") + addrVal + ", " + cityVal + " (" + zipVal + ")\n" +
        (ar ? "الدفع: " : "Payment: ") + payText;
      review.appendChild(infoEl);

      var actions = document.createElement("div");
      actions.style.cssText = "display:flex;gap:.5rem;flex-wrap:wrap";

      var confirmBtn = document.createElement("button");
      confirmBtn.type = "button";
      confirmBtn.className = "btn solid";
      confirmBtn.style.padding = ".5rem 1rem";
      confirmBtn.textContent = ar ? "تأكيد" : "Confirm";

      var cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "x";
      cancelBtn.style.padding = ".5rem 1rem";
      cancelBtn.textContent = ar ? "إلغاء" : "Cancel";

      var waText =
        "The North - " + orderNo + "\n" +
        "Product: " + lines.join(", ") + "\n" +
        "Total: " + total + " EGP\n" +
        "Name: " + nameVal + " | Phone: " + phoneVal + "\n" +
        "Address: " + addrVal + ", " + cityVal + " (" + zipVal + ")\n" +
        "Payment: " + payText;

      var contactBtn = document.createElement("a");
      contactBtn.className = "pill o";
      contactBtn.target = "_blank";
      contactBtn.rel = "noopener";
      contactBtn.href = ["https:/", "wa.me", "201501113511"].join("/") + "?text=" + encodeURIComponent(waText);
      contactBtn.textContent = ar ? "تواصل معنا" : "Contact us";

      confirmBtn.onclick = function () {
        confirmBtn.disabled = true;
        cancelBtn.disabled = true;
        confirmBtn.textContent = ar ? "جاري التأكيد..." : "Confirming...";

        var reqUrl = SHEET_URL
          + "?action=add"
          + "&name=" + encodeURIComponent(nameVal)
          + "&phone=" + encodeURIComponent(phoneVal)
          + "&product=" + encodeURIComponent(lines.join("; "))
          + "&details=" + encodeURIComponent(details)
          + "&total=" + encodeURIComponent(total + " EGP")
          + "&email=" + encodeURIComponent(emailVal)
          + "&img=" + encodeURIComponent("");

        fetch(reqUrl).then(function () {
          localStorage.setItem("tn2_cart", "[]");
          cl.innerHTML = "";
          cf.innerHTML = "";
          var ok = document.createElement("p");
          ok.className = "msg ok";
          ok.textContent = ar
            ? "تم تأكيد طلبك بنجاح! رقم الطلب: " + orderNo + " — راجع بريدك الإلكتروني (أو مجلد Spam / Promotions)."
            : "Order confirmed! Order number: " + orderNo + " — check your inbox (or Spam / Promotions folder).";
          cl.appendChild(ok);
          var bc = document.getElementById("bc");
          if (bc) bc.textContent = (ar ? "السلة" : "Cart") + " (0)";
        });
      };

      cancelBtn.onclick = function () {
        review.remove();
        msgEl.className = "msg";
        msgEl.textContent = ar ? "تم إلغاء الطلب." : "Order canceled.";
      };

      actions.appendChild(confirmBtn);
      actions.appendChild(cancelBtn);
      actions.appendChild(contactBtn);
      review.appendChild(actions);
      cf.appendChild(review);

    };
  }

  var loadedSheet = false;
  function patchOwnerOrders() {
    var ob = document.getElementById("ob");
    var panel = document.getElementById("panel");
    if (!ob || !panel || panel.style.display === "none") return;
    if (!document.getElementById("on")) {
      loadedSheet = false;
      return;
    }
    if (loadedSheet) return;
    loadedSheet = true;

    var wrap = document.createElement("div");
    wrap.style.marginBottom = "1.2rem";
    wrap.innerHTML = "<p class='empty'>Loading sheet orders...</p>";
    ob.insertBefore(wrap, ob.firstChild);

    fetch(SHEET_URL)
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        wrap.innerHTML = "";
        if (!rows || !rows.length) {
          wrap.innerHTML = "<p class='empty'>No orders yet.</p>";
          return;
        }
        rows.slice().reverse().forEach(function (it) {
          var row = document.createElement("div");
          row.className = "row";
          var info = document.createElement("b");
          info.textContent = (it.Name || "Client") + " — " + (it.Phone || "");
          var s1 = document.createElement("small");
          s1.textContent = (it.Product || "") + (it.Total ? " · " + it.Total : "");
          var s2 = document.createElement("small");
          s2.textContent = (it.Details || "") + (it.Date ? " · " + it.Date : "");
          info.appendChild(s1);
          info.appendChild(s2);
          row.appendChild(info);

          var digits = String(it.Phone || "").replace(/\D/g, "");
          if (digits.indexOf("0") === 0) digits = "2" + digits;
          else if (digits && digits.indexOf("20") !== 0) digits = "20" + digits;
          if (digits) {
            var wa = document.createElement("a");
            wa.className = "pill";
            wa.target = "_blank";
            wa.rel = "noopener";
            wa.href = ["https:/", "wa.me", digits].join("/");
            wa.textContent = "WhatsApp";
            row.appendChild(wa);
          }
          wrap.appendChild(row);
        });
      });
  }

  setInterval(patchCheckout, 250);
  setInterval(patchOwnerOrders, 400);
})();
