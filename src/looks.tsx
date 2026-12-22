import { Clock, Gem, Scissors, Wallet } from "lucide-react";
import { PLACE } from "./site";
import { href } from "./nav";
import { photo } from "./fx";

const all = PLACE.services.flatMap((g) => g.items);

/** Four plain facts under the hero, worked out from the salon's own data. */
export function Facts() {
  const items = [
    { Icon: Clock, big: PLACE.hoursText, small: "Walk in or book a slot" },
    { Icon: Scissors, big: `${all.length} services`, small: `From Rs ${Math.min(...all.map((i) => i.price))}, price and time shown` },
    { Icon: Gem, big: `${PLACE.bridal.length} bridal packages`, small: "Make-up, hair and mehendi looks" },
    { Icon: Wallet, big: "Pay at the salon", small: "No online payment, nothing stored" },
  ];
  return (
    <section className="wrap" aria-label="At a glance">
      <ul className="facts">
        {items.map(({ Icon, big, small }) => (
          <li key={big} data-reveal>
            <Icon size={26} aria-hidden />
            <b>{big}</b>
            <span>{small}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Real photos by what they show, each linking to the matching services. These are stand-in photos, not this salon. */
const LOOKS: { name: string; label: string; to: string }[] = [
  { name: "mehendi", label: "Mehendi for the big day", to: "services/#bridal" },
  { name: "braid", label: "Hair and styling", to: "services/" },
  { name: "skin", label: "Skin care", to: "services/" },
  { name: "polish", label: "Manicure and pedicure", to: "services/" },
  { name: "henna", label: "Bridal hands", to: "services/#bridal" },
  { name: "nails", label: "Nail colour", to: "services/" },
];

export function Looks() {
  return (
    <section className="wrap py-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="title" data-reveal>Looks we love</h2>
        <a className="btn" href={href("gallery/")}>All photos</a>
      </div>
      <ul className="looks">
        {LOOKS.map((l) => (
          <li key={l.name} data-reveal>
            <a href={href(l.to)}>
              <img src={photo(l.name)} alt="" loading="lazy" decoding="async" />
              <span>{l.label}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">Stand-in photos from the public domain. A real salon shows its own work here.</p>
    </section>
  );
}
