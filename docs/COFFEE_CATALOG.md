# Coffee collection

All packs weigh 100 g. The price and guests served columns come from [catalog.ts](../src/game/catalog.ts). The game derives unlocks on every load, so existing players retain earned access.

| ID | Product | Gold | Guests served | Artwork |
|---|---|---:|---:|---|
| gayo | Aceh Gayo | 40 | 0 | [Pack](../assets-source/beans/gayo.svg) |
| preanger | Java Preanger | 45 | 5 | [Pack](../assets-source/beans/preanger.svg) |
| kintamani | Bali Kintamani | 50 | 10 | [Pack](../assets-source/beans/kintamani.svg) |
| toraja | Toraja | 55 | 20 | [Pack](../assets-source/beans/toraja.svg) |
| bajawa | Flores Bajawa | 60 | 30 | [Pack](../assets-source/beans/bajawa.svg) |
| wamena | Papua Wamena | 65 | 50 | [Pack](../assets-source/beans/wamena.svg) |

Product names retain their Indonesian spelling in both languages. The product ID indexes the localized region, description and flavor notes in [locale.ts](../src/game/locale.ts). These notes are fictional tasting cues. Origin does not guarantee flavor. Customers accept any available bean. The choice affects stock and spending only.
