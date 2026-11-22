import { describe, expect, it } from "vitest";
import { calculateAuftrag } from "../pricing";
import { toAuftragInput } from "../booking/mapping";
import { defaultState, emptyHecke } from "../booking/state";
import type { BookingState } from "../booking/types";
import { parseStatusFilter } from "./admin";
import { bookedHoursByDate, bookedMinutesByDate, buildCalendar, freeMinutes, isDaySelectable } from "./capacity";
import { loadCalendar } from "./calendar";
import { addDays, berlinToday, bookingWindow, isIsoDate, weekdayIndex } from "./dates";
import { describeItem } from "./describe";
import { buildOrderRecords } from "./mapping";
import { submitBooking } from "./submit";
import type {
  AvailabilityDay,
  BookingLoad,
  BookingRepository,
  CreateOrderResult,
  NewOrder,
  NewOrderItem,
} from "./types";
import { parseWorkdayInput } from "./workday";

const NOW = new Date("2026-11-22T10:00:00Z"); // Sonntag, 22.11.2026 in Berlin
const TERMIN = "2026-11-25";

/** Datenbank im Speicher; ersetzt die Supabase-Umsetzung in den Tests. */
class FakeRepo implements BookingRepository {
  availability: AvailabilityDay[] = [{ date: TERMIN, hours: 8 }];
  loads: BookingLoad[] = [];
  created: { order: NewOrder; items: NewOrderItem[] }[] = [];
  /** Simuliert, dass zwischen Prüfung und Anlegen ein anderer Auftrag den Tag füllt. */
  raceLost = false;
  failWith: Error | null = null;

  async listAvailability(from: string, to: string) {
    if (this.failWith) throw this.failWith;
    return this.availability.filter((a) => a.date >= from && a.date <= to);
  }
  async listLoads(from: string, to: string) {
    return this.loads.filter((l) => l.date >= from && l.date <= to);
  }
  async createOrder(order: NewOrder, items: NewOrderItem[]): Promise<CreateOrderResult> {
    if (this.raceLost) return { ok: false, reason: "capacity_exceeded" };
    this.created.push({ order, items });
    this.loads.push({ date: order.service_date, status: "gebucht", durationMinutes: order.total_duration_minutes });
    return { ok: true, id: "11111111-1111-4111-8111-111111111111" };
  }
}

function state(patch: Partial<BookingState> = {}): BookingState {
  return {
    ...defaultState(),
    address: { strasse: "Hauptstraße 1", plz: "65760", ort: "Eschborn" },
    hecken: [
      {
        ...emptyHecke(),
        id: "h1",
        laenge: "12",
        hoehe: "0_8_bis_1_5",
        teile: ["oberseite", "vorderseite", "rueckseite"],
        verwilderung: "mittel",
        starkerRueckschnitt: "nein",
        erreichbarkeit: "gut",
      },
    ],
    laub: { flaeche: "300", menge: "viel" },
    infos: "Gartentor ist offen.",
    ...patch,
  };
}

/** Eingabe wie sie der Browser schickt. */
function payload(over: { state?: BookingState; termin?: string; consents?: Record<string, boolean>; contact?: object } = {}) {
  const s = over.state ?? state();
  return {
    order: {
      address: s.address,
      hecken: s.hecken,
      rasen: s.rasen,
      laub: s.laub,
      unkraut: s.unkraut,
      premium: s.premium,
      infos: s.infos,
    },
    termin: over.termin ?? TERMIN,
    contact: { name: "Max Muster", email: "max@example.com", telefon: "+49 6196 123456", ...over.contact },
    consents: { costNotice: true, termsAndWithdrawal: true, earlyStart: true, ...over.consents },
  };
}

describe("Datum", () => {
  it("rechnet das heutige Datum in Berlin", () => {
    expect(berlinToday(new Date("2026-11-22T10:00:00Z"))).toBe("2026-11-22");
    // 23:30 UTC ist in Berlin schon der nächste Tag
    expect(berlinToday(new Date("2026-11-22T23:30:00Z"))).toBe("2026-11-23");
    expect(berlinToday(new Date("2026-07-01T22:30:00Z"))).toBe("2026-07-02");
  });

  it("bildet 30 Tage ab morgen", () => {
    const days = bookingWindow("2026-11-22");
    expect(days).toHaveLength(30);
    expect(days[0]).toBe("2026-11-23");
    expect(days[29]).toBe("2026-12-22");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("prüft Daten und Wochentage", () => {
    expect(isIsoDate("2026-02-28")).toBe(true);
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("26-02-28")).toBe(false);
    expect(weekdayIndex("2026-11-23")).toBe(0); // Montag
    expect(weekdayIndex("2026-11-22")).toBe(6); // Sonntag
  });
});

describe("Kapazität", () => {
  const loads = (list: [string, BookingLoad["status"], number][]): BookingLoad[] =>
    list.map(([date, status, durationMinutes]) => ({ date, status, durationMinutes }));

  it("zählt nur Aufträge mit Status gebucht", () => {
    const booked = bookedMinutesByDate(
      loads([
        [TERMIN, "gebucht", 120],
        [TERMIN, "gebucht", 60],
        [TERMIN, "storniert", 300],
        [TERMIN, "verschoben", 300],
        [TERMIN, "erledigt", 300],
      ]),
    );
    expect(booked.get(TERMIN)).toBe(180);
  });

  it("Tag ist frei, wenn verfügbare Stunden minus gebuchte Dauer mindestens die Dauer ergeben", () => {
    expect(freeMinutes(8, 180)).toBe(300);
    expect(isDaySelectable(8, 180, 300)).toBe(true); // genau passend
    expect(isDaySelectable(8, 180, 300.01)).toBe(false);
    expect(isDaySelectable(8, 0, 480)).toBe(true);
    expect(isDaySelectable(8, 0, 481)).toBe(false);
    expect(isDaySelectable(undefined, 0, 1)).toBe(false); // kein Eintrag in availability
  });

  it("baut den Kalender: grün nur mit Eintrag und genug Zeit", () => {
    const availability: AvailabilityDay[] = [
      { date: "2026-11-24", hours: 8 },
      { date: "2026-11-25", hours: 4 },
      { date: "2026-11-26", hours: 8 },
      { date: "2026-12-30", hours: 8 }, // außerhalb der 30 Tage
    ];
    const calendar = buildCalendar(
      "2026-11-22",
      availability,
      loads([
        ["2026-11-26", "gebucht", 300],
        ["2026-11-24", "storniert", 480],
      ]),
      240,
    );
    const byDate = Object.fromEntries(calendar.map((d) => [d.date, d.selectable]));
    expect(calendar).toHaveLength(30);
    expect(byDate["2026-11-23"]).toBe(false); // kein Eintrag
    expect(byDate["2026-11-24"]).toBe(true); // stornierter Auftrag zählt nicht
    expect(byDate["2026-11-25"]).toBe(true); // 4 Std. = genau 240 Min.
    expect(byDate["2026-11-26"]).toBe(false); // 480 - 300 = 180 < 240
    expect(byDate["2026-12-30"]).toBeUndefined();
  });

  it("lädt den Kalender über die Schnittstelle", async () => {
    const repo = new FakeRepo();
    const data = await loadCalendar(repo, 240, NOW);
    expect(data.today).toBe("2026-11-22");
    expect(data.days.filter((d) => d.selectable).map((d) => d.date)).toEqual([TERMIN]);
  });

  it("rechnet gebuchte Stunden je Tag für die Admin-Ansicht", () => {
    const hours = bookedHoursByDate(loads([[TERMIN, "gebucht", 150], [TERMIN, "gebucht", 90]]));
    expect(hours.get(TERMIN)).toBe(4);
  });
});

describe("Abbildung auf Datenbankzeilen", () => {
  const result = () => calculateAuftrag(toAuftragInput(state()));

  it("legt je Leistungsart eine Position mit Angaben als JSON an", () => {
    const { order, items } = buildOrderRecords({
      state: state(),
      result: result(),
      contact: { name: " Max Muster ", email: "max@example.com", telefon: "0123456" },
      termin: TERMIN,
      now: NOW,
    });
    expect(order).toMatchObject({
      contact_name: "Max Muster",
      street: "Hauptstraße 1",
      postal_code: "65760",
      city: "Eschborn",
      package: "basis",
      service_date: TERMIN,
      team_notes: "Gartentor ist offen.",
      total_price_cents: 23568,
      premium_surcharge_cents: 0,
      total_duration_minutes: 240,
      consents_accepted_at: NOW.toISOString(),
    });
    expect(items.map((i) => [i.position, i.service, i.price_cents, i.duration_minutes])).toEqual([
      [1, "heckenschnitt", 8568, 120],
      [2, "laubbeseitigung", 15000, 120],
    ]);
    expect(items[0].details).toEqual({
      hecken: [
        {
          label: null,
          lengthM: 12,
          heightStep: "0_8_bis_1_5",
          heightM: 1.5,
          parts: ["oberseite", "vorderseite", "rueckseite"],
          overgrowth: "mittel",
          heavyCut: false,
          access: "gut",
        },
      ],
    });
    expect(items[1].details).toEqual({ areaM2: 300, amount: "viel" });
    // Summe der Positionen = Gesamtpreis (Basis)
    expect(items.reduce((s, i) => s + i.price_cents, 0)).toBe(order.total_price_cents);
  });

  it("übernimmt Premium-Aufschlag und Paket", () => {
    const s = state({ premium: true });
    const r = calculateAuftrag(toAuftragInput(s));
    const { order } = buildOrderRecords({
      state: s,
      result: r,
      contact: { name: "A B", email: "a@b.de", telefon: "123456" },
      termin: TERMIN,
      now: NOW,
    });
    expect(order.package).toBe("premium");
    expect(order.premium_surcharge_cents).toBe(4714);
    expect(order.total_price_cents).toBe(23568 + 4714);
  });

  it("macht gespeicherte Angaben lesbar", () => {
    const { items } = buildOrderRecords({
      state: state(),
      result: result(),
      contact: { name: "A B", email: "a@b.de", telefon: "123456" },
      termin: TERMIN,
      now: NOW,
    });
    const hecke = describeItem("heckenschnitt", items[0].details)[0];
    expect(hecke.title).toBe("Hecke 1");
    expect(hecke.rows).toContainEqual({ label: "Höhe", value: "0,8 bis 1,5 m" });
    expect(hecke.rows).toContainEqual({ label: "Länge", value: "12 m" });
    expect(describeItem("laubbeseitigung", items[1].details)[0].rows).toContainEqual({ label: "Laubmenge", value: "Viel" });
    expect(describeItem("rasenmaehen", null)[0].rows[0].value).toBe("–");
  });
});

describe("Absenden auf dem Server", () => {
  it("legt Auftrag und Positionen an; Preis und Dauer kommen vom Server", async () => {
    const repo = new FakeRepo();
    // Ein Browser könnte Preis und Dauer mitschicken; sie werden ignoriert.
    const raw = { ...payload(), totalPriceCents: 1, totalDurationMinutes: 1 };
    const result = await submitBooking(repo, raw, NOW);
    expect(result).toEqual({ ok: true, orderId: "11111111-1111-4111-8111-111111111111" });
    expect(repo.created).toHaveLength(1);
    const { order, items } = repo.created[0];
    expect(order.total_price_cents).toBe(23568);
    expect(order.total_duration_minutes).toBe(240);
    expect(items).toHaveLength(2);
  });

  it("verlangt alle drei Bestätigungen", async () => {
    for (const key of ["costNotice", "termsAndWithdrawal", "earlyStart"]) {
      const repo = new FakeRepo();
      const result = await submitBooking(repo, payload({ consents: { [key]: false } }), NOW);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.code).toBe("invalid");
        expect(result.fieldErrors).toHaveProperty(`consents.${key}`);
      }
      expect(repo.created).toHaveLength(0);
    }
  });

  it("prüft die Kontaktdaten", async () => {
    const repo = new FakeRepo();
    const result = await submitBooking(
      repo,
      payload({ contact: { name: "", email: "kein-mail", telefon: "abc" } }),
      NOW,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual(["contact.email", "contact.name", "contact.telefon"]);
    expect(repo.created).toHaveLength(0);
  });

  it("lehnt Adressen außerhalb des Einzugsgebiets ab", async () => {
    const repo = new FakeRepo();
    const s = state({ address: { strasse: "Weg 1", plz: "10115", ort: "Berlin" } });
    const result = await submitBooking(repo, payload({ state: s }), NOW);
    expect(result).toMatchObject({ ok: false, code: "out_of_area" });
    expect(repo.created).toHaveLength(0);
  });

  it("lehnt unvollständige oder ungültige Leistungen ab", async () => {
    const repo = new FakeRepo();
    const bad = state({ laub: { flaeche: "0", menge: "viel" } });
    expect(await submitBooking(repo, payload({ state: bad }), NOW)).toMatchObject({ ok: false, code: "invalid" });

    const none = state({ hecken: [], laub: null });
    expect(await submitBooking(repo, payload({ state: none }), NOW)).toMatchObject({ ok: false, code: "invalid" });

    const raw = payload();
    (raw.order.hecken[0] as { hoehe: string }).hoehe = "unbekannt";
    expect(await submitBooking(repo, raw, NOW)).toMatchObject({ ok: false, code: "invalid" });
    expect(repo.created).toHaveLength(0);
  });

  it("lehnt Tage außerhalb der nächsten 30 Tage ab (auch heute und vergangene)", async () => {
    const repo = new FakeRepo();
    repo.availability = ["2026-11-22", "2026-11-21", "2026-12-23", "2026-12-22"].map((date) => ({ date, hours: 8 }));
    for (const termin of ["2026-11-22", "2026-11-21", "2026-12-23"]) {
      expect(await submitBooking(repo, payload({ termin }), NOW)).toMatchObject({ ok: false, code: "date_unavailable" });
    }
    expect(await submitBooking(repo, payload({ termin: "2026-02-30" }), NOW)).toMatchObject({ ok: false });
    expect(repo.created).toHaveLength(0);
    // letzter Tag des Fensters geht
    expect(await submitBooking(repo, payload({ termin: "2026-12-22" }), NOW)).toMatchObject({ ok: true });
  });

  it("lehnt Tage ohne Eintrag in availability ab", async () => {
    const repo = new FakeRepo();
    repo.availability = [];
    expect(await submitBooking(repo, payload(), NOW)).toMatchObject({ ok: false, code: "date_unavailable" });
  });

  it("überbucht nie: der zweite Auftrag passt nicht mehr auf den Tag", async () => {
    const repo = new FakeRepo(); // 8 Std. = 480 Min.; der Auftrag braucht 240
    expect(await submitBooking(repo, payload(), NOW)).toMatchObject({ ok: true });
    expect(await submitBooking(repo, payload(), NOW)).toMatchObject({ ok: true }); // 480 von 480
    const third = await submitBooking(repo, payload(), NOW);
    expect(third).toMatchObject({ ok: false, code: "date_unavailable" });
    expect(repo.created).toHaveLength(2);
  });

  it("stornierte Aufträge geben die Zeit wieder frei", async () => {
    const repo = new FakeRepo();
    repo.loads = [{ date: TERMIN, status: "storniert", durationMinutes: 480 }];
    expect(await submitBooking(repo, payload(), NOW)).toMatchObject({ ok: true });
  });

  it("meldet, wenn der Tag zwischen Prüfung und Anlegen voll wird", async () => {
    const repo = new FakeRepo();
    repo.raceLost = true;
    expect(await submitBooking(repo, payload(), NOW)).toMatchObject({ ok: false, code: "date_unavailable" });
    expect(repo.created).toHaveLength(0);
  });

  it("macht aus Datenbankfehlern eine allgemeine Meldung ohne Details", async () => {
    const repo = new FakeRepo();
    repo.failWith = new Error("connection refused 10.0.0.1");
    const quiet = console.error;
    console.error = () => {};
    try {
      const result = await submitBooking(repo, payload(), NOW);
      expect(result).toMatchObject({ ok: false, code: "error" });
      expect(JSON.stringify(result)).not.toContain("10.0.0.1");
    } finally {
      console.error = quiet;
    }
  });
});

describe("Admin-Hilfen", () => {
  it("liest den Statusfilter", () => {
    expect(parseStatusFilter("gebucht")).toBe("gebucht");
    expect(parseStatusFilter(["erledigt", "x"])).toBe("erledigt");
    expect(parseStatusFilter("quatsch")).toBe("alle");
    expect(parseStatusFilter(undefined)).toBe("alle");
  });

  it("prüft Arbeitstage", () => {
    expect(parseWorkdayInput("2026-11-25", "7,5")).toEqual({ ok: true, date: "2026-11-25", hours: 7.5 });
    expect(parseWorkdayInput("2026-11-25", "8")).toMatchObject({ ok: true, hours: 8 });
    expect(parseWorkdayInput("25.11.2026", "8")).toMatchObject({ ok: false, field: "date" });
    expect(parseWorkdayInput("2026-11-25", "0")).toMatchObject({ ok: false, field: "hours" });
    expect(parseWorkdayInput("2026-11-25", "24,5")).toMatchObject({ ok: false, field: "hours" });
    expect(parseWorkdayInput("2026-11-25", "viel")).toMatchObject({ ok: false, field: "hours" });
  });
});
