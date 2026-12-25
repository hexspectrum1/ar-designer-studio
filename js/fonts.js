/* Loads the web fonts without holding up the page: text shows in a fallback font until they arrive */
document.head.append(Object.assign(document.createElement("link"), {
  rel: "stylesheet",
  href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap",
}));
