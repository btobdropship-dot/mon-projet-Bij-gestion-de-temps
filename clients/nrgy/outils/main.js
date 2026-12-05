/* Menu mobile, formulaire de démonstration, carte chargée au clic. Aucun envoi de données. */
(function () {
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (btn && menu) {
    var fermer = function (focus) { menu.classList.remove('ouvert'); btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus(); };
    btn.addEventListener('click', function () {
      var ouvert = btn.getAttribute('aria-expanded') === 'true';
      if (ouvert) { fermer(false); } else { menu.classList.add('ouvert'); btn.setAttribute('aria-expanded', 'true'); var a = menu.querySelector('a'); if (a) a.focus(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') fermer(true); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) fermer(false); });
  }

  var fr = document.documentElement.lang !== 'en';
  document.querySelectorAll('form[data-demo]').forEach(function (form) {
    var retour = form.querySelector('.form-retour');
    var msg = function (champ) {
      if (champ.validity.valueMissing) return fr ? 'Ce champ est obligatoire.' : 'This field is required.';
      if (champ.validity.typeMismatch) return fr ? 'Adresse e-mail invalide (exemple : nom@domaine.fr).' : 'Invalid email address (e.g. name@domain.com).';
      if (champ.validity.patternMismatch) return fr ? 'Numéro de téléphone invalide : 8 chiffres au moins.' : 'Invalid phone number: at least 8 digits.';
      return champ.validationMessage;
    };
    var verifier = function (champ) {
      var id = champ.id + '-err', err = document.getElementById(id);
      if (champ.checkValidity()) { champ.removeAttribute('aria-invalid'); champ.removeAttribute('aria-describedby'); if (err) err.remove(); return true; }
      champ.setAttribute('aria-invalid', 'true'); champ.setAttribute('aria-describedby', id);
      if (!err) { err = document.createElement('p'); err.className = 'erreur'; err.id = id; champ.insertAdjacentElement('afterend', err); }
      err.textContent = msg(champ);
      return false;
    };
    form.querySelectorAll('input, select, textarea').forEach(function (c) {
      // Effacer l'erreur pendant la saisie (pas au blur) : sinon le bouton bouge sous le clic et l'envoi est perdu.
      var maj = function () { if (c.hasAttribute('aria-invalid')) verifier(c); };
      c.addEventListener('input', maj); c.addEventListener('change', maj);
      c.addEventListener('blur', function (e) {
        if (e.relatedTarget && e.relatedTarget.type === 'submit') return;
        if (c.value && !c.checkValidity()) verifier(c);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var premier = null;
      form.querySelectorAll('input, select, textarea').forEach(function (c) { if (!verifier(c) && !premier) premier = c; });
      if (premier) { retour.textContent = ''; premier.focus(); return; }
      retour.textContent = fr ? 'Maquette de démonstration : formulaire non envoyé.' : 'Demo mock-up: form not sent.';
    });
  });

  document.querySelectorAll('.carte[data-src]').forEach(function (bloc) {
    var b = bloc.querySelector('.carte-btn');
    if (!b) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = bloc.getAttribute('data-src'); f.title = bloc.getAttribute('data-titre') || 'Carte'; f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      bloc.innerHTML = ''; bloc.appendChild(f); bloc.classList.add('chargee'); f.focus();
    });
  });
})();
