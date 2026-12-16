// Client facts for the homepage. Source: veon/client.json (ids in comments). Nothing here is invented.
export const phones = [
  { tel: "+380688765258", label: "(068) 876 52 58" }, // company.contacts.phones, main call button
  { tel: "+380957353223", label: "(095) 735 32 23" },
  { tel: "+380443555678", label: "(044) 355 56 78" },
] as const;
export const mainPhone = phones[0];
export const emails = ["info@rezydentsyia.com.ua", "gm@rezydentsyia.com.ua"] as const; // B-C029
export const telegram = { url: "https://t.me/Rezydentsyia", label: "@Rezydentsyia" }; // B-C030
export const address = "вул. Дарницька, 82, м. Яготин, 07700, Україна"; // B-C004
export const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("вул. Дарницька, 82, Яготин, 07700");
export const socials = [
  { name: "Instagram", url: "https://www.instagram.com/bazaotdykharezidentsia/" },
  { name: "Facebook", url: "https://www.facebook.com/RecreationCenterResidence/" },
  { name: "YouTube", url: "https://www.youtube.com/channel/UCxTLGunjRsOonLNpaEVjtTg" },
] as const;
export const soon = "Розділ у розробці";
