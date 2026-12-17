(function () {
  var SHEET_URL = "https://script.google.com/macros/s/AKfycbyQTZZsmZw1JvP4s2-4nGKn6zENirLFZlKTyGSzxh5P1-_jr5JTW6mSaCTUo2WA3zzP/exec;"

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
      var details = orderNo + " | Email: " + emailVal + " | Address: " + addrVal + ", " + cityVal + " | Postal: " + zipVal;

      newBtn.disabled = true;
      newBtn.textContent = ar ? "جاري تسجيل الطلب..." : "Placing order...";

      fetch(SHEET_URL, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify({
          name: nameVal,
          phone: phoneVal,
          product: lines.join("; "),
          details: details,
          total: total + " EGP"
        })
      }).then(function () {
        localStorage.setItem("tn2_cart", "[]");
        cl.innerHTML = "";
        cf.innerHTML = "";
        var ok = document.createElement("p");
        ok.className = "msg ok";
        ok.textContent = (ar ? "تم تسجيل طلبك بنجاح! رقم الطلب: " : "Order confirmed! Order number: ") + orderNo;
        cl.appendChild(ok);
        var bc = document.getElementById("bc");
        if (bc) bc.textContent = (ar ? "السلة" : "Cart") + " (0)";
      });
    };
  }

  setInterval(patchCheckout, 250);
})();
