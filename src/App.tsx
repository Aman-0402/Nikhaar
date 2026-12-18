import { lazy, Suspense, useState, type FormEvent } from "react";
import { Check, Clock, MapPin, MessageCircle, Phone, Plus, Sparkles } from "lucide-react";
import { bookingMessage, chosenServices, duration, totals, whatsappUrl } from "./logic.js";
import { DEVELOPER, PLACE } from "./site";
import { photo, Pic, PhotoStrip, useFx, Words } from "./fx";
import { Band, Faq, Steps } from "./sections";
import { wants3D } from "./wants3d";

// Three.js is a separate file that only the visitors who get the 3D hero download.
const Hero3D = lazy(() => import("./Hero3D"));

type Service = { name: string; price: number; mins: number };

const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACE.mapQuery)}`;
const hello = whatsappUrl(PLACE.phone, `Hello ${PLACE.name}, I have a question.`);
const send = (text: string) => window.open(whatsappUrl(PLACE.phone, text), "_blank", "noopener");

export default function App() {
  useFx();
  const [show3D] = useState(wants3D);
  const [names, setNames] = useState<string[]>([]);
  const lines = chosenServices(PLACE.services, names) as Service[];
  const total = totals(lines);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const toggle = (name: string) => setNames((n) => (n.includes(name) ? n.filter((x) => x !== name) : [...n, name]));

  const book = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as { name: string; date: string; time: string };
    if (lines.length) send(bookingMessage(PLACE.name, lines, v));
  };

  return (
    <>
      <p className="bg-ink px-4 py-2 text-center text-sm text-white">Sample website. Name, address, services and prices are placeholders.</p>

      <header className="sticky top-0 z-20 border-b border-line bg-page/90 backdrop-blur">
        <div className="wrap flex items-center justify-between gap-3 py-3">
        <a href="#top" className="font-display text-3xl font-bold text-plum">{PLACE.name}</a>
        <nav className="hidden gap-6 font-bold md:flex">
          <a href="#services">Services</a><a href="#bridal">Bridal</a><a href="#visit">Visit</a>
        </nav>
        <a className="btn btn-solid" href="#book">Book{lines.length > 0 && ` (${lines.length})`}</a>
        </div>
      </header>

      <section id="top" className="hero-photo flex min-h-[78svh] items-center py-14 [--shade:linear-gradient(90deg,var(--color-page)_20%,color-mix(in_oklab,var(--color-page)_72%,transparent)_60%,transparent)]">
        <img src={photo("hero")} alt="" fetchPriority="high" />
        {show3D && <Suspense fallback={null}><Hero3D /></Suspense>}
        <div className="wrap relative">
        <div className="max-w-3xl">
          <p className="flex items-center gap-2 font-bold uppercase tracking-widest text-plum"><Sparkles size={18} aria-hidden />{PLACE.tagline}</p>
          <h1 className="mt-4 font-display text-6xl font-bold leading-[0.95] text-balance md:text-8xl">
            <Words text="Your glow," /> <em className="text-plum"><Words text="your time." from={2} /></em>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink">Pick your services, see the price and time, and send your appointment on WhatsApp.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-solid" href="#services">Choose services</a>
            <a className="btn" href="#bridal">Bridal packages</a>
          </div>
        </div>
        </div>
      </section>

      <div className="py-4"><PhotoStrip names={["s1", "s2", "s3", "s4", "s5", "s6"]} /></div>

      <main>
        <section id="services" className="wrap grid items-start gap-10 py-12 lg:grid-cols-[3fr_2fr]">
          <div>
            <h2 className="title" data-reveal>Services and prices</h2>
            {PLACE.services.map((group) => (
              <div key={group.section} className="mt-8" data-reveal="left">
                <Pic name={group.section === "Hair" ? "hair" : group.section === "Skin" ? "skin" : "hands"} alt="" className="zoom mb-4 aspect-[21/7] rounded-3xl" />
                <h3 className="border-b border-plum pb-2 font-display text-2xl font-bold text-plum">{group.section}</h3>
                <ul>
                  {group.items.map((i) => {
                    const on = names.includes(i.name);
                    return (
                      <li key={i.name} className="flex items-center gap-3 border-b border-line py-3">
                        <span className="min-w-0 flex-1 font-bold">{i.name}
                          <span className="block text-sm font-normal text-muted">{duration(i.mins)}</span>
                        </span>
                        <span className="font-bold tabular-nums">Rs {i.price}</span>
                        <button type="button" aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${i.name}`} className={`btn size-11 p-0 ${on ? "btn-solid" : ""}`} onClick={() => toggle(i.name)}>
                          {on ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <form id="book" onSubmit={book} className="grid scroll-mt-4 gap-4 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-4">
            <h2 className="font-display text-3xl font-bold">Book appointment</h2>
            {lines.length === 0 ? (
              <p className="text-muted">Nothing chosen yet. Press + next to a service.</p>
            ) : (
              <ul className="grid gap-1" aria-live="polite">
                {lines.map((l) => (
                  <li key={l.name} className="flex justify-between gap-3"><span>{l.name}</span><span className="tabular-nums">Rs {l.price}</span></li>
                ))}
                <li className="mt-2 flex justify-between border-t border-ink pt-2 text-xl font-extrabold"><span>Total</span><span>Rs {total.price}</span></li>
                <li className="flex items-center gap-2 text-sm text-muted"><Clock size={16} aria-hidden />About {duration(total.mins)}</li>
              </ul>
            )}
            <label className="label">Your name
              <input className="field" name="name" required maxLength={60} pattern=".*\S.*" autoComplete="name" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="label">Date<input className="field" name="date" type="date" required min={today} defaultValue={today} /></label>
              <label className="label">Time<input className="field" name="time" type="time" required min={PLACE.opens} max={PLACE.closes} defaultValue="11:00" /></label>
            </div>
            <button className="btn btn-solid" type="submit" disabled={!lines.length}><MessageCircle size={18} aria-hidden />Book on WhatsApp</button>
            <p className="text-sm text-muted">The salon confirms on WhatsApp. This website takes no payment and stores nothing.</p>
          </form>
        </section>

        <section id="bridal" className="bg-plum py-14 text-white">
          <div className="wrap">
            <h2 className="title" data-reveal>Bridal packages</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {PLACE.bridal.map((p) => (
                <article key={p.name} data-reveal data-tilt className="grid content-start gap-3 rounded-t-[4rem] rounded-b-3xl bg-white p-6 pt-6 text-ink">
                  <Pic name={`bridal${PLACE.bridal.indexOf(p) + 1}`} alt="" className="zoom mx-auto aspect-square w-3/4 max-w-72 rounded-t-full rounded-b-2xl" />
                  <h3 className="font-display text-3xl font-bold">{p.name}</h3>
                  <p className="text-2xl font-extrabold text-plum">Rs {p.price.toLocaleString("en-IN")}</p>
                  <ul className="grid gap-2">
                    {p.includes.map((x) => <li key={x} className="flex gap-2"><Check size={18} aria-hidden className="mt-1 shrink-0 text-plum" />{x}</li>)}
                  </ul>
                  <button type="button" className="btn mt-2" onClick={() => send(`Hello ${PLACE.name}, I want to know about the ${p.name} bridal package.`)}>Ask on WhatsApp</button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <Steps title="How booking works" steps={[["Pick services","Add what you want. Price and time add up as you go."],["Send on WhatsApp","Choose a date and time and send the request in one tap."],["Get confirmation","The salon replies to confirm your slot."]]} />
        <Faq items={[["Do I pay online?","No. You pay at the salon after your visit."],["Is my slot fixed once I send?","It is a request. It is fixed when the salon confirms on WhatsApp."],["Can I change the services later?","Yes. Reply on the same WhatsApp chat."],["Are these real prices?","No. This is a sample website with placeholder prices."]]} />

        <section id="visit" className="wrap py-14">
          <h2 className="title" data-reveal>Visit us</h2>
          <p className="mt-3 text-lg">{PLACE.hoursText}</p>
          <p className="text-muted">{PLACE.address}</p>
          <a className="btn mt-4" href={directions} target="_blank" rel="noreferrer"><MapPin size={18} aria-hidden />Open in Google Maps</a>
        </section>
        <Band image="s1" title="Ready for your glow?"><a href="#services">Choose services</a></Band>
      </main>

      <footer className="bg-ink pb-24 pt-6 text-sm text-white/80 md:pb-6">
        <div className="wrap flex flex-wrap justify-between gap-3">
          <p>{PLACE.name}, {PLACE.tagline}</p>
          <p>Website by <a className="font-bold text-gold underline" href={whatsappUrl(DEVELOPER.phone, `I want a website like ${PLACE.name}.`)} target="_blank" rel="noreferrer">{DEVELOPER.name}</a></p>
        </div>
      </footer>

      <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 flex gap-2 border-t border-line bg-white p-3 md:hidden">
        {PLACE.phone && <a className="btn flex-1" href={`tel:+91${PLACE.phone}`}><Phone size={18} aria-hidden />Call</a>}
        <a className="btn flex-1" href={hello} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
        <a className="btn btn-solid flex-1" href="#book">{lines.length ? `Book, Rs ${total.price}` : "Book"}</a>
      </nav>
    </>
  );
}
