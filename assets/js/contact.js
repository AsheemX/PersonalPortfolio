/* Contact form: front-end validation + mailto-based send workflow.
   There is no backend, so this builds a mailto: link from the
   validated fields and opens the visitor's email client.
   Swap in a service like Formspree or EmailJS if you want messages
   delivered without opening the visitor's mail app. */
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const FALLBACK_EMAIL = "asheem.malek@gmail.com";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function destEmail() {
    var profile = window.portfolioContent && window.portfolioContent.profile;
    return (profile && profile.email) || FALLBACK_EMAIL;
  }

  function t(key, fallback) {
    const el = document.querySelector('[data-i18n="' + key + '"]');
    return el ? el.textContent : fallback;
  }

  function setError(field, message) {
    const err = form.querySelector('[data-error-for="' + field + '"]');
    if (err) err.textContent = message || "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = form.elements["name"];
    const email = form.elements["email"];
    const subject = form.elements["subject"];
    const message = form.elements["message"];
    let valid = true;

    [name, subject, message].forEach(function (field) {
      if (!field.value.trim()) {
        setError(field.name, t("contact.form.err.required", "This field is required."));
        valid = false;
      } else {
        setError(field.name, "");
      }
    });

    if (!email.value.trim()) {
      setError("email", t("contact.form.err.required", "This field is required."));
      valid = false;
    } else if (!emailPattern.test(email.value.trim())) {
      setError("email", t("contact.form.err.email", "Please enter a valid email address."));
      valid = false;
    } else {
      setError("email", "");
    }

    const status = document.getElementById("formStatus");
    if (!valid) {
      if (status) { status.removeAttribute("data-state"); status.textContent = ""; }
      return;
    }

    const body =
      "Name: " + name.value + "\n" +
      "Email: " + email.value + "\n\n" +
      message.value;
    const mailto =
      "mailto:" + destEmail() +
      "?subject=" + encodeURIComponent(subject.value) +
      "&body=" + encodeURIComponent(body);

    window.location.href = mailto;

    if (status) {
      status.setAttribute("data-state", "success");
      status.textContent = t("contact.form.success", "Your email app should now be open with the message ready to send.");
    }
    form.reset();
  });
});
