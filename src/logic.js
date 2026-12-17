export const whatsappUrl = (phone, text) =>
  `https://wa.me/${phone ? `91${phone}` : ""}?text=${encodeURIComponent(text)}`;

/** The chosen services, in menu order. */
export const chosenServices = (groups, names) => groups.flatMap((g) => g.items).filter((i) => names.includes(i.name));

export const totals = (lines) =>
  lines.reduce((t, l) => ({ price: t.price + l.price, mins: t.mins + l.mins }), { price: 0, mins: 0 });

export function duration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ") || "0 min";
}

export function bookingMessage(place, lines, { name, date, time }) {
  const t = totals(lines);
  return [
    `Appointment request for ${place}`,
    `Name: ${name.trim()}`,
    `Date: ${date.split("-").reverse().join("-")}`,
    `Time: ${time}`,
    ...lines.map((l) => `- ${l.name} (Rs ${l.price})`),
    `Total: Rs ${t.price}, about ${duration(t.mins)}`,
  ].join("\n");
}
