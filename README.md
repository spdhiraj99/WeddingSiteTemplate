# Indian wedding invitation template

Invite your guests in **English, हिन्दी or हरियाणवी**. Share your photos, the plan for each ceremony and directions to the venue. Then let the two families settle who gets the groom’s shoes.

[Download the template](https://github.com/spdhiraj99/WeddingSiteTemplate/archive/refs/heads/main.zip) · [Make it yours](#make-it-yours) · [Explore the games](#two-games-one-pair-of-shoes)

![Arjun and Kavya’s sample invitation with a marigold-framed portrait, wedding date and calendar links](docs/screenshots/invitation.jpg)

## From the first Haldi to the last dance

Guests can tap a portrait to flip through photos, open a ceremony to see what happens and what to wear, or save the whole itinerary to their calendar. The sample covers **ten events over three days**, with space for travel tips, family updates and an RSVP link.

<p align="center">
  <img src="docs/screenshots/hindi.jpg" width="32%" alt="Hindi invitation on a phone with the couple’s portrait and wedding date">
  <img src="docs/screenshots/haldi.jpg" width="32%" alt="Haldi ceremony details with outfit colours, venue and calendar options">
  <img src="docs/screenshots/travel.jpg" width="32%" alt="Travel guide with a hand-drawn route between the two venues">
</p>

## Two games, one pair of shoes

In the wedding tradition of *joota chhupai*, the bride’s side hides the groom’s shoes and negotiates their return. Guests can try both sides of the rivalry on a phone or keyboard.

| Joota Chori | Joota Chhupai |
| --- | --- |
| ![A bridesmaid jumps between platforms with the stolen shoes in a courtyard](docs/screenshots/chori.jpg) | ![The bride’s team chases the groom through a maze with a minute on the clock](docs/screenshots/chase.jpg) |
| Grab a laddoo, dodge the groomsmen and escape through three levels with the shoes. | Pick a side in a 60-second maze chase. Steal the shoes or defend the groom until the clock runs out. |

Tap **Play** on the invitation for Joota Chori. Choose **Original courtyard chase** on the game menu for Joota Chhupai.

## Make it yours

[Download and extract the ZIP](https://github.com/spdhiraj99/WeddingSiteTemplate/archive/refs/heads/main.zip), or clone with Git 2.30+ for automatic SHA-256 support. From the template folder, run the wizard with Python 3.9+.

```sh
python3 scripts/personalize.py
```

Enter your names, dates, venues, map links, RSVP form and contact details. The wizard creates a separate folder for your invitation. To preview the default folder, run this command and open [localhost:8081](http://127.0.0.1:8081/).

```sh
python3 -m http.server 8081 --bind 127.0.0.1 --directory ../my-invitation
```

The screenshots use fictional details and AI-generated photos. [Swap in your photos](GUIDE.md#replacing-the-photographs), check the ceremony times and travel directions, and [publish your invitation](GUIDE.md#publishing) on a static host.

[Technical guide](GUIDE.md) · [Custom game audio](game/assets/voices/README.md) · [Credits](assets/CREDITS.md) · [MIT license](LICENSE)
