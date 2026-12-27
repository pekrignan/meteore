(function () {
  'use strict';

  // ---------- Réglages ----------
  const VIES_DEPART = 3;
  const POINTS_ETOILE = 10;
  const DUREE_NIVEAU = 15;        // secondes entre deux hausses de difficulté
  const DUREE_INVINCIBLE = 1;     // secondes de répit après un choc
  const VITESSE_VAISSEAU = 380;   // pixels par seconde
  const VITESSE_SOURIS = 900;     // vitesse maximale quand il suit la souris
  const DUREE_SECOUSSE = 0.3;     // secondes de tremblement après un choc
  const FORCE_SECOUSSE = 10;      // pixels
  const DUREE_GAIN = 0.8;         // secondes d'affichage du « +10 »
  const VOLUME = 0.3;             // entre 0 et 1
  const CLE_MEILLEUR ='meteore.meilleurScore';

  const COULEURS = {
    fond: '#0b1330',
    texte: '#ffffff',
    texteDoux: '#aab4d4',
    vaisseau: '#ffffff',
    meteore: '#85786b',
    cratere: '#665b50',
    etoile: '#f5c542'
  };

  const canvas = document.getElementById('jeu');
  const ctx = canvas.getContext('2d');
  // Dimensions du monde du jeu, indépendantes de la taille réelle à l'écran.
  // La largeur est fixe ; la hauteur s'allonge sur les écrans de téléphone.
  const L = 600;
  const H_MIN = 800;
  const H_MAX = 1300;
  let H = H_MIN;

  // ---------- État ----------
  let etat = 'titre';             // 'titre', 'jeu', 'pause' ou 'fin'
  let score = 0;
  let vies = VIES_DEPART;
  let temps = 0;                  // temps de jeu, hors pause
  let invincible = 0;
  let prochainMeteore = 0;
  let prochaineEtoile = 0;
  let meteores = [];
  let etoiles = [];
  let particules = [];
  let gains = [];                 // les « +10 » qui montent
  let secousse = 0;               // secondes de tremblement restantes
  let decalage = { x: 0, y: 0 };
  let tempsFin = 0;               // secondes depuis la fin de partie
  let meilleur = lireMeilleur();
  const vaisseau = { x: L / 2, y: H - 60, r: 18 };
  const touches = { gauche: false, droite: false };
  const doigts = new Map();       // doigts posés : identifiant -> -1 (gauche) ou 1 (droite)
  let cibleSouris = null;         // position à rejoindre, ou null si la souris ne pilote pas
  let tactile = window.matchMedia('(pointer: coarse)').matches;

  const fond = [];
  for (let i = 0; i < 90; i++) {
    const profondeur = Math.random();
    fond.push({
      x: Math.random() * L,
      y: Math.random() * H,
      taille: 1 + profondeur * 1.5,
      vitesse: 30 + profondeur * 130,
      alpha: 0.25 + profondeur * 0.5
    });
  }

  // ---------- Taille de l'écran ----------
  function adapterTaille() {
    const largeur = Math.max(1, document.documentElement.clientWidth);
    const hauteur = Math.max(1, document.documentElement.clientHeight);
    const ancienneH = H;
    H = Math.max(H_MIN, Math.min(H_MAX, Math.round((L * hauteur) / largeur)));

    const echelle = Math.min(largeur / L, hauteur / H);
    const densite = window.devicePixelRatio || 1;
    canvas.style.width = L * echelle + 'px';
    canvas.style.height = H * echelle + 'px';
    canvas.width = Math.max(1, Math.round(L * echelle * densite));
    canvas.height = Math.max(1, Math.round(H * echelle * densite));
    ctx.setTransform(canvas.width / L, 0, 0, canvas.height / H, 0, 0);

    vaisseau.y = H - 60;
    for (const p of fond) p.y *= H / ancienneH;
  }

  // ---------- Sons ----------
  let audio = null;
  let volume = null;
  let muet = false;

  // Les navigateurs n'autorisent le son qu'après une action du joueur.
  function activerSon() {
    const Contexte = window.AudioContext || window.webkitAudioContext;
    if (!Contexte) return;
    if (!audio) {
      audio = new Contexte();
      volume = audio.createGain();
      volume.gain.value = muet ? 0 : VOLUME;
      volume.connect(audio.destination);
    }
    if (audio.state !== 'running') audio.resume().catch(function () {});
  }

  function basculerSon() {
    muet = !muet;
    if (volume) volume.gain.value = muet ? 0 : VOLUME;
  }

  // Une note qui glisse d'une fréquence à l'autre et s'éteint.
  function note(forme, de, vers, delai, duree) {
    if (!audio || audio.state !== 'running') return;
    const debut = audio.currentTime + delai;
    const oscillateur = audio.createOscillator();
    const enveloppe = audio.createGain();
    oscillateur.type = forme;
    oscillateur.frequency.setValueAtTime(de, debut);
    oscillateur.frequency.exponentialRampToValueAtTime(vers, debut + duree);
    enveloppe.gain.setValueAtTime(0.0001, debut);
    enveloppe.gain.exponentialRampToValueAtTime(1, debut + 0.01);
    enveloppe.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
    oscillateur.connect(enveloppe);
    enveloppe.connect(volume);
    oscillateur.start(debut);
    oscillateur.stop(debut + duree);
  }

  function sonEtoile() {
    note('sine', 880, 880, 0, 0.09);
    note('sine', 1320, 1320, 0.07, 0.16);
  }

  function sonChoc() {
    note('sawtooth', 220, 45, 0, 0.3);
    note('square', 90, 35, 0, 0.25);
  }

  function sonFin() {
    note('triangle', 440, 440, 0.3, 0.2);
    note('triangle', 349, 349, 0.5, 0.2);
    note('triangle', 262, 220, 0.7, 0.5);
  }

  // ---------- Meilleur score ----------
  // localStorage peut être bloqué par le navigateur : le jeu continue sans lui.
  function lireMeilleur() {
    try {
      return Number(localStorage.getItem(CLE_MEILLEUR)) || 0;
    } catch (e) {
      return 0;
    }
  }

  function ecrireMeilleur(valeur) {
    try {
      localStorage.setItem(CLE_MEILLEUR, String(valeur));
    } catch (e) { /* le score reste en mémoire */ }
  }

  // ---------- Déroulement ----------
  function hasard(min, max) {
    return min + Math.random() * (max - min);
  }

  function niveau() {
    return Math.floor(temps / DUREE_NIVEAU);
  }

  function nouvellePartie() {
    score = 0;
    vies = VIES_DEPART;
    temps = 0;
    invincible = 0;
    prochainMeteore = 0.8;
    prochaineEtoile = 1.5;
    meteores = [];
    etoiles = [];
    particules = [];
    gains = [];
    secousse = 0;
    decalage = { x: 0, y: 0 };
    tempsFin = 0;
    vaisseau.x = L / 2;
    cibleSouris = null;
    etat = 'jeu';
  }

  // Appelée une seule fois à la fin de chaque partie.
  function finDePartie(scoreFinal) {
    if (scoreFinal > meilleur) {
      meilleur = scoreFinal;
      ecrireMeilleur(meilleur);
    }
    // Dans le site, le jeu est affiché dans une page : il lui envoie le score.
    // Le message n'est remis que si cette page vient du même site.
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'meteore:fin', score: scoreFinal }, window.location.origin);
    }
  }

  function creerMeteore() {
    const r = hasard(14, 34);
    const points = [];
    for (let i = 0; i < 10; i++) points.push(hasard(0.82, 1.08));
    meteores.push({
      x: hasard(r, L - r),
      y: -r * 1.1,
      r: r,
      vitesse: hasard(150, 230) * (1 + niveau() * 0.15),
      angle: hasard(0, Math.PI * 2),
      rotation: hasard(-1.5, 1.5),
      points: points
    });
  }

  function creerEtoile() {
    const r = 13;
    etoiles.push({ x: hasard(r, L - r), y: -r, r: r, vitesse: hasard(130, 190) });
  }

  function exploser(x, y) {
    const couleurs = [COULEURS.vaisseau, COULEURS.meteore, COULEURS.etoile];
    for (let i = 0; i < 28; i++) {
      const angle = hasard(0, Math.PI * 2);
      const vitesse = hasard(60, 300);
      const duree = hasard(0.35, 0.8);
      particules.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * vitesse,
        vy: Math.sin(angle) * vitesse,
        r: hasard(2, 5),
        duree: duree,
        reste: duree,
        couleur: couleurs[i % couleurs.length]
      });
    }
    secousse = DUREE_SECOUSSE;
  }

  function avancerEffets(dt) {
    for (const p of particules) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.reste -= dt;
    }
    particules = particules.filter(function (p) { return p.reste > 0; });

    for (const g of gains) {
      g.y -= 80 * dt;
      g.reste -= dt;
    }
    gains = gains.filter(function (g) { return g.reste > 0; });

    // Le tremblement faiblit jusqu'à s'arrêter.
    secousse = Math.max(0, secousse - dt);
    const force = FORCE_SECOUSSE * (secousse / DUREE_SECOUSSE);
    decalage = { x: hasard(-force, force), y: hasard(-force, force) };
  }

  // Le dernier doigt posé l'emporte sur les autres et sur le clavier.
  function directionVoulue() {
    if (doigts.size > 0) return Array.from(doigts.values()).pop();
    return (touches.droite ? 1 : 0) - (touches.gauche ? 1 : 0);
  }

  function seTouchent(a, b, marge) {
    return Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * marge;
  }

  function avancerFond(dt) {
    const acceleration = etat === 'jeu' ? 1 + niveau() * 0.15 : 0.5;
    for (const p of fond) {
      p.y += p.vitesse * acceleration * dt;
      if (p.y > H) {
        p.y = -3;
        p.x = Math.random() * L;
      }
    }
  }

  function avancerJeu(dt) {
    temps += dt;
    invincible = Math.max(0, invincible - dt);

    if (cibleSouris !== null) {
      const pas = VITESSE_SOURIS * dt;
      vaisseau.x += Math.max(-pas, Math.min(pas, cibleSouris - vaisseau.x));
    } else {
      vaisseau.x += directionVoulue() * VITESSE_VAISSEAU * dt;
    }
    vaisseau.x = Math.max(vaisseau.r, Math.min(L - vaisseau.r, vaisseau.x));

    prochainMeteore -= dt;
    if (prochainMeteore <= 0) {
      creerMeteore();
      prochainMeteore = Math.max(0.16, 0.8 * Math.pow(0.82, niveau())) * hasard(0.7, 1.3);
    }
    prochaineEtoile -= dt;
    if (prochaineEtoile <= 0) {
      creerEtoile();
      prochaineEtoile = hasard(1.2, 2.4);
    }

    for (const m of meteores) {
      m.y += m.vitesse * dt;
      m.angle += m.rotation * dt;
    }
    for (const e of etoiles) e.y += e.vitesse * dt;

    etoiles = etoiles.filter(function (e) {
      if (seTouchent(e, vaisseau, 1.1)) {
        score += POINTS_ETOILE;
        gains.push({ x: Math.max(30, Math.min(L - 30, e.x)), y: vaisseau.y - 40, reste: DUREE_GAIN });
        sonEtoile();
        return false;
      }
      return e.y < H + e.r;
    });

    meteores = meteores.filter(function (m) {
      if (invincible === 0 && vies > 0 && seTouchent(m, vaisseau, 0.88)) {
        vies--;
        invincible = DUREE_INVINCIBLE;
        exploser((m.x + vaisseau.x) / 2, (m.y + vaisseau.y) / 2);
        sonChoc();
        return false;
      }
      return m.y < H + m.r * 1.1;
    });

    if (vies === 0) {
      etat = 'fin';
      sonFin();
      finDePartie(score);
    }
  }

  // ---------- Dessin ----------
  function ecrire(texte, x, y, taille, couleur, alignement, gras) {
    ctx.font = (gras ? 'bold ' : '') + taille + 'px system-ui, "Segoe UI", sans-serif';
    ctx.fillStyle = couleur;
    ctx.textAlign = alignement || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texte, x, y);
  }

  function dessinerFond() {
    ctx.fillStyle = '#ffffff';
    for (const p of fond) {
      ctx.globalAlpha = p.alpha;
      ctx.fillRect(p.x, p.y, p.taille, p.taille * 1.8);
    }
    ctx.globalAlpha = 1;
  }

  function dessinerVaisseau(x, y) {
    ctx.fillStyle = COULEURS.vaisseau;
    ctx.beginPath();
    ctx.moveTo(x, y - 24);
    ctx.lineTo(x + 19, y + 18);
    ctx.lineTo(x, y + 9);
    ctx.lineTo(x - 19, y + 18);
    ctx.closePath();
    ctx.fill();
  }

  function dessinerMeteore(m) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.angle);
    ctx.fillStyle = COULEURS.meteore;
    ctx.beginPath();
    m.points.forEach(function (p, i) {
      const a = (i / m.points.length) * Math.PI * 2;
      ctx.lineTo(Math.cos(a) * m.r * p, Math.sin(a) * m.r * p);
    });
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COULEURS.cratere;
    ctx.beginPath();
    ctx.arc(-m.r * 0.3, -m.r * 0.2, m.r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(m.r * 0.35, m.r * 0.3, m.r * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function dessinerEtoile(x, y, r) {
    ctx.fillStyle = COULEURS.etoile;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rayon = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * rayon, y + Math.sin(a) * rayon);
    }
    ctx.closePath();
    ctx.fill();
  }

  function dessinerPartie() {
    etoiles.forEach(function (e) { dessinerEtoile(e.x, e.y, e.r); });
    meteores.forEach(dessinerMeteore);
    // Le vaisseau clignote tant qu'il est invincible, et disparaît au dernier choc.
    if (vies > 0 && Math.floor(invincible * 10) % 2 === 0) dessinerVaisseau(vaisseau.x, vaisseau.y);
    for (const p of particules) {
      ctx.globalAlpha = p.reste / p.duree;
      ctx.fillStyle = p.couleur;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const g of gains) {
      ctx.globalAlpha = g.reste / DUREE_GAIN;
      ecrire('+' + POINTS_ETOILE, g.x, g.y, 26, COULEURS.etoile, 'center', true);
    }
    ctx.globalAlpha = 1;
    ecrire('Score : ' + score, 20, 30, 22, COULEURS.texte, 'left');
    ecrire('Vies : ' + vies, 20, 60, 22, COULEURS.texte, 'left');
  }

  function voile() {
    ctx.fillStyle = 'rgba(6, 11, 26, 0.7)';
    ctx.fillRect(0, 0, L, H);
  }

  function dessiner() {
    const haut = (H - H_MIN) / 2;   // garde les textes centrés sur les écrans hauts

    ctx.fillStyle = COULEURS.fond;
    ctx.fillRect(0, 0, L, H);
    ctx.save();
    ctx.translate(decalage.x, decalage.y);
    dessinerFond();
    if (etat !== 'titre') dessinerPartie();
    ctx.restore();

    if (etat === 'titre') {
      ecrire('Météore', L / 2, haut + 270, 76, COULEURS.texte, 'center', true);
      ecrire('Évite les météores, attrape les étoiles : 10 points chacune.', L / 2, haut + 350, 20, COULEURS.texteDoux);
      ecrire(tactile ? 'Touche l\'écran pour jouer' : 'Appuie sur Espace pour jouer', L / 2, haut + 450, 28, COULEURS.etoile);
      ecrire(tactile ? 'Touche à gauche ou à droite pour piloter' : 'Souris, ← → ou A / D : piloter   ·   P : pause   ·   M : son',
        L / 2, haut + 510, tactile ? 22 : 18, COULEURS.texteDoux);
      dessinerVaisseau(vaisseau.x, vaisseau.y);
    } else if (etat === 'pause') {
      voile();
      ecrire('Pause', L / 2, haut + 360, 60, COULEURS.texte, 'center', true);
      ecrire('P pour reprendre', L / 2, haut + 430, 24, COULEURS.etoile);
    } else if (etat === 'fin') {
      // L'écran de fin apparaît en fondu, pour laisser voir l'explosion.
      ctx.globalAlpha = Math.max(0, Math.min(1, (tempsFin - 0.3) / 0.4));
      voile();
      ecrire('Partie terminée', L / 2, haut + 270, 52, COULEURS.texte, 'center', true);
      ecrire('Score : ' + score, L / 2, haut + 360, 32, COULEURS.texte);
      ecrire('Meilleur score : ' + meilleur, L / 2, haut + 410, 24, COULEURS.texteDoux);
      ecrire(tactile ? 'Touche l\'écran pour rejouer' : 'Espace pour rejouer', L / 2, haut + 500, 28, COULEURS.etoile);
      ctx.globalAlpha = 1;
    }

    if (muet) ecrire('Son coupé', L - 20, 30, 18, COULEURS.texteDoux, 'right');
  }

  // ---------- Clavier ----------
  // e.key suit la lettre imprimée sur la touche, en AZERTY comme en QWERTY.
  function directionDe(e) {
    const touche = e.key.toLowerCase();
    if (touche === 'arrowleft' || touche === 'a') return 'gauche';
    if (touche === 'arrowright' || touche === 'd') return 'droite';
    return null;
  }

  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    tactile = false;
    activerSon();

    const direction = directionDe(e);
    if (direction) {
      touches[direction] = true;
      cibleSouris = null;
      e.preventDefault();
    } else if (e.key === ' ') {
      e.preventDefault();
      if (!e.repeat && (etat === 'titre' || etat === 'fin')) nouvellePartie();
    } else if (e.key.toLowerCase() === 'p' && !e.repeat) {
      if (etat === 'jeu') etat = 'pause';
      else if (etat === 'pause') etat = 'jeu';
    } else if (e.key.toLowerCase() === 'm' && !e.repeat) {
      basculerSon();
    }
  });

  window.addEventListener('keyup', function (e) {
    const direction = directionDe(e);
    if (direction) touches[direction] = false;
  });

  // Si la fenêtre perd le focus, le relâchement des touches n'est pas reçu.
  window.addEventListener('blur', function () {
    touches.gauche = false;
    touches.droite = false;
    doigts.clear();
  });

  // ---------- Souris et tactile ----------
  // Tout l'écran réagit, y compris les marges autour du canvas.
  function coteDe(e) {
    return e.clientX < document.documentElement.clientWidth / 2 ? -1 : 1;
  }

  // Le vaisseau suit la position horizontale du curseur.
  function viserSouris(e) {
    const cadre = canvas.getBoundingClientRect();
    cibleSouris = ((e.clientX - cadre.left) / cadre.width) * L;
  }

  window.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    tactile = e.pointerType !== 'mouse';
    activerSon();
    if (etat === 'titre') {
      nouvellePartie();
    } else if (etat === 'fin') {
      // Court délai : un geste de pilotage ne relance pas la partie par erreur.
      if (tempsFin > 0.8) nouvellePartie();
    } else if (tactile) {
      cibleSouris = null;
      doigts.set(e.pointerId, coteDe(e));
    }
    if (!tactile) viserSouris(e);
  });

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') viserSouris(e);
    else if (doigts.has(e.pointerId)) doigts.set(e.pointerId, coteDe(e));
  });

  function leverDoigt(e) {
    doigts.delete(e.pointerId);
    // Sur téléphone, le son n'est autorisé qu'au moment où le doigt se lève.
    if (e.type === 'pointerup' && e.pointerType !== 'mouse') activerSon();
  }
  window.addEventListener('pointerup', leverDoigt);
  window.addEventListener('pointercancel', leverDoigt);

  // Un appui long ne doit pas ouvrir de menu pendant la partie.
  window.addEventListener('contextmenu', function (e) {
    if (tactile) e.preventDefault();
  });

  window.addEventListener('resize', adapterTaille);

  // ---------- Boucle ----------
  let precedent = null;

  function boucle(maintenant) {
    // Le pas est plafonné pour éviter un saut après un changement d'onglet.
    const dt = precedent === null ? 0 : Math.min((maintenant - precedent) / 1000, 0.05);
    precedent = maintenant;

    if (etat !== 'pause') avancerFond(dt);
    if (etat === 'jeu') avancerJeu(dt);
    if (etat === 'fin') tempsFin += dt;
    if (etat === 'jeu' || etat === 'fin') avancerEffets(dt);
    dessiner();
    requestAnimationFrame(boucle);
  }

  adapterTaille();
  requestAnimationFrame(boucle);
})();
