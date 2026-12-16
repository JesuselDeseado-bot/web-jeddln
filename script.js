const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

menuButton?.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
  menuButton.textContent = isOpen ? "×" : "☰";
});

navigation?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    if (menuButton) {
      menuButton.textContent = "☰";
      menuButton.setAttribute("aria-label", "Abrir menú");
    }
  });
});

const slides = [
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=2000&q=85",
  "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=2000&q=85",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=2000&q=85"
];
const hero = document.querySelector(".hero");
const dots = [...document.querySelectorAll(".slide-dot")];
let activeSlide = 0;
let carouselTimer;

function showSlide(index) {
  activeSlide = index;
  hero.style.backgroundImage = `url("${slides[index]}")`;
  dots.forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === index);
    dot.setAttribute("aria-current", dotIndex === index ? "true" : "false");
  });
}

function startCarousel() {
  window.clearInterval(carouselTimer);
  carouselTimer = window.setInterval(() => {
    showSlide((activeSlide + 1) % slides.length);
  }, 6000);
}

dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    showSlide(Number(dot.dataset.slide));
    startCarousel();
  });
});

showSlide(0);
startCarousel();

document.querySelector("#year").textContent = new Date().getFullYear();

// Contenido administrable desde Pages CMS
async function loadEditableContent() {
  try {
    const [response, sermonsResponse, eventsResponse] = await Promise.all([
      fetch("data/site.json"),
      fetch("data/sermons.json"),
      fetch("data/events.json")
    ]);
    if (!response.ok) throw new Error("No se pudo cargar data/site.json");
    const site = await response.json();
    document.querySelectorAll("[data-content]").forEach((element) => {
      const value = element.dataset.content.split(".").reduce((obj, key) => obj?.[key], site);
      if (typeof value === "string") element.textContent = value;
    });
    if (Array.isArray(site.hero?.slides) && site.hero.slides.length) {
      slides.splice(0, slides.length, ...site.hero.slides);
      showSlide(0);
    }
    const instagram = document.querySelector('[data-contact="instagram"]');
    if (site.contact?.instagram) {
      instagram.href = site.contact.instagram;
      instagram.hidden = false;
      instagram.textContent = "Instagram";
    }
    const whatsapp = document.querySelector('[data-contact="whatsapp"]');
    if (site.contact?.whatsapp) {
      whatsapp.href = site.contact.whatsapp.startsWith("http") ? site.contact.whatsapp : "https://wa.me/" + site.contact.whatsapp.replace(/\\D/g, "");
      whatsapp.hidden = false;
      whatsapp.textContent = "WhatsApp";
    }
    const sermons = sermonsResponse.ok ? await sermonsResponse.json() : [];
    if (Array.isArray(sermons) && sermons.length) {
      const container = document.querySelector(".sermon-reading");
      sermons.forEach((sermon) => {
        const article = document.createElement("article");
        article.className = "sermon-entry";
        const title = document.createElement("h4");
        title.textContent = sermon.title || "";
        const verse = document.createElement("p");
        verse.className = "sermon-verse";
        verse.textContent = sermon.verse || "";
        const body = document.createElement("div");
        body.className = "sermon-body";
        body.textContent = sermon.body || "";
        article.append(title, verse, body);
        container.append(article);
      });
    }
    const events = eventsResponse.ok ? await eventsResponse.json() : [];
    const eventList = document.querySelector("#event-list");
    if (Array.isArray(events) && events.length) {
      eventList.textContent = "";
      events.forEach((event) => {
        const item = document.createElement("article");
        item.className = "event-entry";
        const title = document.createElement("h3");
        title.textContent = event.title || "";
        const date = document.createElement("p");
        date.textContent = [event.date, event.time].filter(Boolean).join(" · ");
        const description = document.createElement("p");
        description.textContent = event.description || "";
        item.append(title, date, description);
        eventList.append(item);
      });
    }
  } catch (error) {
    console.warn("Se mantiene el contenido inicial del sitio:", error);
  }
}
loadEditableContent();
