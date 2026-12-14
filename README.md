# Learnfront

Vue, Vue Router and Bulma classwork.

## Run locally

```sh
bun install
bun run dev
```

## Production build

```sh
bun run build
```

Use the ToDo, Modals, Important and Messages tabs to open the classwork pages.

## Kunstigalerii

Valitud API on [Art Institute of Chicago API](https://api.artic.edu/docs/). API on avalik, toetab CORS-i ega vaja API võtit. [Näidispäring tagastab teoste andmed JSON-ina](https://api.artic.edu/api/v1/artworks/27992?fields=id,title,image_id).

Ava menüüs **Kunstigalerii** (`/#/kunst`). Galeriis on vabakasutuses teoste pildid, pealkirjad, autorid ja tehnika. Otsinguga saad leida teoseid või kunstnikke ning nuppudega **Eelmine** ja **Järgmine** tulemusi sirvida. Teose pealkiri avab muuseumi lehe.

Kui muuseumi pildiserver ei vasta, otsib galerii teose ID järgi sama teose vabakasutuses pilti Wikimedia Commonsist. Hokusai „Suure laine” konkreetse tõmmise varupilt pärineb Print Japanist. Kaardil kuvatakse varupildi allikas või teose kirjeldus, kui pilti ei leitud.
