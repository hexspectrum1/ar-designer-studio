# AR Designer Studio

Online shop for AR Designer Studio, Jaipur: bridal wear, lehengas and sarees.
A static site (HTML, CSS, JavaScript) with no build step. Any push to `main` updates the live site.

## Run it locally
`python -m http.server 5173` in this folder, then open http://localhost:5173

## Add or change products
Open `admin.html` on the live site and connect with a fine-grained GitHub key limited to this repository (Contents: Read and write). The page explains the steps. Products are stored in `data/products.json` and photos in `assets/products/`.

## Edit other content
Contact details, the "Try the Look" story and the atelier steps are in `js/content.js`. The home page also repeats the address, hours and phone number in `index.html`.

## How orders work
Orders and appointment requests open WhatsApp with the details filled in. The site stores no customer data and takes no payments.

## Before launch
- Legal pages are drafts and must be reviewed by the client or their lawyer before launch. Fill in every `[PLACEHOLDER]` in `privacy.html`.
- Replace concept images with photographs of the real pieces and untick "Photos are design concepts".
- Add real prices.

## After changing any CSS or JS
Run `python tools/stamp.py` before you commit, so visitors get matching files. Products added in `admin.html` do not need this.
