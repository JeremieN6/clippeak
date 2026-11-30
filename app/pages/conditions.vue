<script setup lang="ts">
useHead({ title: 'Conditions d’utilisation – Clippeak' })
</script>

<template>
  <LegalLayout title="Conditions d’utilisation" updated="30 novembre 2026">
    <p>Clippeak est un service en bêta, accessible sur invitation. En te connectant, tu acceptes les conditions ci-dessous.</p>

    <h2>Le service</h2>
    <p>Clippeak repère les bons moments de tes lives Twitch, en fait des clips verticaux et te les propose. <strong>Tu valides chaque clip : rien n’est publié sans ton accord.</strong> Approuver un clip ne le publie pas ; la publication est une action séparée, que tu lances toi-même vers les plateformes que tu as connectées (tout de suite ou, quand la plateforme le permet, à la date que tu choisis).</p>

    <h2>Accès sur invitation</h2>
    <p>L’accès est limité aux chaînes invitées, pour que le service reste rapide pour chacun. Une invitation peut être retirée ; tes données sont alors conservées jusqu’à ta demande de suppression (voir la <NuxtLink to="/confidentialite">politique de confidentialité</NuxtLink>).</p>

    <h2>Offres et limites</h2>
    <p>Ce que Clippeak prépare chaque mois est limité selon ton offre. L’offre gratuite couvre 2 lives par mois, découpés en entier ; le parrainage peut en ajouter. L’offre payante se compte en clips. Le temps de live dont le contenu est analysé est lui aussi limité : 10 heures par mois en gratuit, 100 heures avec l’offre payante. Une offre payante peut être proposée : le paiement et la gestion de l’abonnement (carte, factures, annulation) se font chez Stripe. Quand ta limite du mois est atteinte, tes lives sont mis en attente et reprennent le mois suivant ; tes clips déjà préparés restent disponibles. Les prix sont indiqués en euros, sans TVA : TVA non applicable, art. 293 B du CGI. Les offres, limites et prix peuvent évoluer, et tu en es informé avant tout changement qui te concerne.</p>
    <p>L’offre payante s’achète par packs de 120 clips par mois (de 1 à 5 packs), au même prix par pack. Tu choisis un paiement mensuel, facturé chaque mois, ou annuel, facturé en une seule fois pour douze mois à un prix inférieur à douze mensualités. L’abonnement se renouvelle automatiquement à la fin de chaque période. Tu peux le résilier à tout moment depuis « Gérer mon abonnement » : il reste actif jusqu’à la fin de la période déjà payée, puis ton compte repasse à l’offre gratuite. Tu peux aussi changer le nombre de packs ou le rythme de paiement depuis ce même portail.</p>

    <h2>Ton contenu</h2>
    <ul>
      <li>Tu restes propriétaire de tes lives, de tes fichiers et de tes clips.</li>
      <li>Tu nous autorises seulement à les traiter pour te fournir le service (analyse, montage, stockage, et publication quand tu la demandes).</li>
      <li>Tu garantis avoir les droits sur ce que tu déposes : vidéos, sons, images d’illustration (B-roll), photos. Ne dépose pas de contenu dont tu n’as pas les droits.</li>
      <li>Tu es responsable de ce que tu publies sur tes plateformes et du respect de leurs règles.</li>
    </ul>

    <h2>Ce qui est interdit</h2>
    <ul>
      <li>Utiliser Clippeak pour un contenu illégal, haineux, ou qui porte atteinte aux droits d’autrui.</li>
      <li>Chercher à contourner l’accès sur invitation ou à surcharger le service.</li>
      <li>Utiliser le compte d’une autre personne ou déposer ses photos sans son accord.</li>
    </ul>

    <h2>Plateformes tierces</h2>
    <p>Twitch, YouTube, TikTok et Instagram appartiennent à leurs propriétaires respectifs. Leur disponibilité, leurs règles et leurs limites peuvent changer et peuvent affecter Clippeak. Clippeak n’est ni affilié ni approuvé par ces plateformes.</p>
    <p>La publication sur YouTube utilise les services d’API YouTube (YouTube API Services). <strong>En connectant ton compte YouTube à Clippeak, tu acceptes d’être lié par les <a href="https://www.youtube.com/t/terms" rel="noopener" target="_blank">conditions d’utilisation de YouTube</a></strong> ; les données concernées sont traitées selon les <a href="https://policies.google.com/privacy" rel="noopener" target="_blank">règles de confidentialité de Google</a> et notre <a href="/confidentialite">politique de confidentialité</a>.</p>

    <p>La publication sur TikTok utilise l’API de publication de TikTok (Content Posting API). <strong>En connectant ton compte TikTok à Clippeak, tu acceptes d’être lié par les <a href="https://www.tiktok.com/legal/page/row/terms-of-service/en" rel="noopener" target="_blank">conditions d’utilisation de TikTok</a></strong> ; les données concernées sont traitées selon la <a href="https://www.tiktok.com/legal/page/row/privacy-policy/en" rel="noopener" target="_blank">politique de confidentialité de TikTok</a> et notre <a href="/confidentialite">politique de confidentialité</a>. Chaque publication est lancée par toi, après avoir choisi la visibilité et les options sur l’écran de publication et accepté la <a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" rel="noopener" target="_blank">Confirmation d’utilisation de la musique</a> de TikTok ; si ton contenu promeut une marque, tu dois le déclarer avant de publier. Tu restes responsable des contenus que tu publies. TikTok peut limiter le nombre de publications ou en refuser certaines : Clippeak ne garantit pas qu’une publication aboutisse.</p>

    <p>La publication sur Instagram utilise l’API Instagram de Meta (« Instagram API with Unified Login », connexion par Meta). <strong>En connectant ton compte Instagram à Clippeak, tu acceptes d’être lié par les <a href="https://help.instagram.com/581066165581870" rel="noopener" target="_blank">conditions d’utilisation d’Instagram</a></strong> ; les données concernées sont traitées selon la <a href="https://privacycenter.instagram.com/policy" rel="noopener" target="_blank">politique de confidentialité d’Instagram</a> et notre <a href="/confidentialite#instagram">politique de confidentialité</a>. Le compte doit être professionnel (Pro ou Créateur). Chaque Reel est publié sur ton clic, avec la légende que tu as vérifiée ; tu restes responsable des contenus que tu publies. Instagram peut limiter le nombre de publications ou en refuser certaines : Clippeak ne garantit pas qu’une publication aboutisse.</p>

    <h2>Bêta : pas de garantie de résultat</h2>
    <p>Le service évolue vite. Nous faisons le maximum pour produire de bons clips, mais nous ne garantissons ni leur qualité, ni leur performance, ni une disponibilité permanente. Vérifie toujours un clip avant de l’approuver.</p>

    <h2>Fin du service</h2>
    <p>Tu peux arrêter à tout moment et demander la suppression de ton compte. Nous pouvons suspendre un compte qui ne respecte pas ces conditions.</p>

    <h2 id="editeur">Éditeur et contact</h2>
    <p>Clippeak est édité par Sassify. Contact : <a href="mailto:contact.clippeak@sassify.fr">contact.clippeak@sassify.fr</a>.</p>
  </LegalLayout>
</template>
