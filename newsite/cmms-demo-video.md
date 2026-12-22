---
layout: newsite-guide
permalink: /newsite/cmms-demo-video/
canonical_url: https://www.smartspanner.com/cmms-demo-video/
sitemap: false
image: /assets/img/features/asset-record.png
title: Watch the Smartspanner demo
description: Follow a maintenance request from the first report through to the completed work order in this recorded demo.
links:
- title: Work orders
  url: /work-order-management-software/
- title: Getting started
  url: /onboarding/
---
<button type="button" class="play-demo">Play the recorded demo on Vimeo →</button>

<script>
document.querySelector('.play-demo').addEventListener('click', function () {
  const player = document.createElement('iframe');
  player.title = 'Smartspanner CMMS demo';
  const url = new URL('https://player.vimeo.com/video/519444930');
  url.searchParams.set('dnt', '1');
  url.searchParams.set('autoplay', '1');
  player.src = url.href;
  player.allow = 'autoplay; fullscreen';
  this.replaceWith(player);
  player.focus();
});
</script>

## Have a particular job in mind?

Tell us what you maintain and which step takes the most time. In a live demo we can work through the example with you.
